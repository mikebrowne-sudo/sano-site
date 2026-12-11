// Phase H.4 — daily SMS cron (day-before reminders + overdue payment cadence).
//
// Invoked by the Netlify Scheduled Function in netlify/functions/
// once per day. Auth: Bearer token must equal CRON_SECRET. Uses the
// service-role Supabase client because the cron runs without a user
// session and needs to read jobs / invoices / clients / contractors.
//
// Two tasks run sequentially:
//
//   A. Day-before reminders. Picks jobs where scheduled_date is
//      tomorrow (NZ-local) and status is draft/assigned. For each
//      job, sends customer.job_reminder_day_before to the client and
//      contractor.job_reminder_day_before to the contractor.
//      Per-job, per-audience same-day dedupe via notification_logs.
//
//   B. Overdue invoice reminders. Picks invoices where status='sent'
//      and due_date < today (NZ-local). Cadence:
//        • first reminder once daysOverdue >= 3
//        • subsequent reminders only when last reminder >= 7 days ago
//        • hard cap of 3 reminders per invoice
//      State is derived entirely from notification_logs — no schema
//      additions needed.
//
// Failures inside one task do not block the other. Any per-row
// failure is captured in the response summary.errors[]; sendNotification
// itself writes notification_logs for every outcome.

import { NextRequest, NextResponse } from 'next/server'
import { getServiceSupabase } from '@/lib/supabase-service'
import { sendNotification } from '@/lib/notifications/send'
import { hoursToConfirm, CONFIRMATION_START_DATE } from '@/lib/hours-confirmation'
import { generateDueRecurringInvoices } from '@/app/portal/recurring-jobs/_lib/generate-recurring-invoice'
import { generateDueRecurringJobs } from '@/app/portal/recurring-jobs/_lib/generate-due-recurring-jobs'
import { autoApproveCompletedRecurringJobs } from '@/lib/recurring-pay-auto-approve'
import { ACCOUNTS_TODO_WEEKDAYS } from '@/lib/accounts-todo-email'
import { loadAccountsTodoEmail, ACCOUNTS_TODO_SENT_ACTION } from '@/lib/accounts-todo-send'
import { sendInternalEmail } from '@/lib/resend'
import { nzToday } from '@/lib/nz-date'
import { loadReminderCandidates } from '@/lib/invoice-reminder-candidates'
import { firstTextDue, smsAmountsOwing } from '@/lib/payment-reminder-sms'
import { daysSinceChase, lastChaseByInvoice, loadChases } from '@/lib/recent-chase'
import { MIN_DAYS_BETWEEN_REMINDERS } from '@/lib/invoice-reminders'
// Contractor statement reminder imports removed with Task D (Phase 2,
// 2026-08-17) — see the retirement note at the Task D marker below.

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const BUSINESS_NAME  = 'Sano'
const BUSINESS_PHONE = '0800 726 686'

// ── Date helpers (Pacific/Auckland) ────────────────────────────────

function nzDateString(offsetDays = 0): string {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Pacific/Auckland',
    year: 'numeric', month: '2-digit', day: '2-digit',
  })
  const [y, m, d] = fmt.format(new Date()).split('-')
  const today = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)))
  today.setUTCDate(today.getUTCDate() + offsetDays)
  return today.toISOString().slice(0, 10)
}

function fmtDateNZ(iso: string): string {
  return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-NZ', {
    weekday: 'short', day: 'numeric', month: 'short',
  })
}

function fmtFullDateNZ(iso: string): string {
  return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-NZ', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

// ── Handler ────────────────────────────────────────────────────────

async function runDaily(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret) {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 500 })
  }
  const auth = request.headers.get('authorization')
  if (auth !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = getServiceSupabase()
  const summary = {
    started_at: new Date().toISOString(),
    day_before: {
      jobs_scanned: 0,
      customer_sent: 0, customer_skipped: 0,
      contractor_sent: 0, contractor_skipped: 0,
    },
    overdue: {
      invoices_scanned: 0,
      sent: 0, skipped: 0,
    },
    confirm_hours: {
      workers_scanned: 0,
      sent: 0, skipped: 0,
    },
    errors: [] as string[],
  }

  const todayStartUTC = new Date()
  todayStartUTC.setUTCHours(0, 0, 0, 0)
  const todayStartIso = todayStartUTC.toISOString()

  // Money-critical work FIRST (recurring invoices, recurring jobs, recurring
  // pay). This function has a time limit; if the SMS loops below ever run
  // long, the reminders are what gets cut short, never the billing.
  // ════ Task C — Recurring invoices (draft generation) ════════════
  // Raise the monthly client invoice for any recurring contract whose
  // next_invoice_date is due. Drafts only — they surface in the "Send
  // draft invoices" to-do for staff to review + send.
  try {
    const recurring = await generateDueRecurringInvoices(supabase, nzDateString(0))
    ;(summary as typeof summary & { recurring_invoices?: unknown }).recurring_invoices = recurring
    if (recurring.errors.length) summary.errors.push(...recurring.errors.map((e) => `recurring: ${e}`))
  } catch (e) {
    summary.errors.push(`recurring_invoices: ${(e as Error).message}`)
  }

  // ════ Task E — Recurring JOB occurrences (rolling generation) ════
  // Keep every active recurring contract topped up with a rolling six weeks of
  // future occurrences, so setting a contract active is all staff have to do.
  // Idempotent: dates that already have an occurrence are skipped, so re-running
  // creates nothing. Occurrences appear in the contractor's calendar
  // immediately (both jobs.contractor_id and the job_workers row are set).
  try {
    const recurringJobs = await generateDueRecurringJobs(supabase, nzDateString(0))
    ;(summary as typeof summary & { recurring_jobs?: unknown }).recurring_jobs = recurringJobs
    if (recurringJobs.errors.length) {
      summary.errors.push(...recurringJobs.errors.map((e) => `recurring_jobs: ${e}`))
    }
  } catch (e) {
    summary.errors.push(`recurring_jobs: ${(e as Error).message}`)
  }

  // ════ Task F — Auto-approve contractor pay for recurring visits ════
  // Backstop for the inline approve on "Mark complete": any recurring
  // occurrence completed in the last 60 days with no contractor payable gets
  // one. Idempotent (one payable per job + contractor).
  try {
    const since = new Date(Date.now() - 60 * 86400000).toISOString()
    const autoPay = await autoApproveCompletedRecurringJobs(supabase, since)
    ;(summary as typeof summary & { recurring_pay?: unknown }).recurring_pay = {
      scanned: autoPay.scanned, approved: autoPay.approved,
    }
    if (autoPay.errors.length) summary.errors.push(...autoPay.errors.map((e) => `recurring_pay: ${e}`))
  } catch (e) {
    summary.errors.push(`recurring_pay: ${(e as Error).message}`)
  }

  // ════ Task A — Day-before reminders ════════════════════════════
  try {
    const tomorrow = nzDateString(1)

    const { data: jobs, error: jobsErr } = await supabase
      .from('jobs')
      .select(`
        id, job_number, title, address, scheduled_date, scheduled_time,
        allowed_hours, status, client_id, contractor_id, deleted_at,
        clients ( name, phone ),
        contractors ( full_name, phone )
      `)
      .eq('scheduled_date', tomorrow)
      .in('status', ['draft', 'assigned'])
      .is('deleted_at', null)

    if (jobsErr) {
      summary.errors.push(`day_before query: ${jobsErr.message}`)
    } else if (jobs) {
      summary.day_before.jobs_scanned = jobs.length
      const fmtDate = fmtDateNZ(tomorrow)

      for (const job of jobs) {
        const baseVars = {
          job_title:      job.title ?? job.job_number,
          job_number:     job.job_number,
          site_address:   job.address ?? '',
          scheduled_date: fmtDate,
          scheduled_time: job.scheduled_time ?? '',
          allowed_hours:  job.allowed_hours != null ? String(job.allowed_hours) : '',
          business_name:  BUSINESS_NAME,
          business_phone: BUSINESS_PHONE,
        }

        // ── Customer ────────────────────────────────────────────
        if (job.client_id && job.clients) {
          const client = job.clients as unknown as { name: string | null; phone: string | null }
          const { count: alreadySent } = await supabase
            .from('notification_logs')
            .select('id', { count: 'exact', head: true })
            .eq('type', 'job_reminder_day_before')
            .eq('audience', 'customer')
            .eq('related_job_id', job.id)
            .eq('status', 'sent')
            .gte('created_at', todayStartIso)
          if ((alreadySent ?? 0) > 0) {
            summary.day_before.customer_skipped++
          } else {
            const r = await sendNotification(supabase, {
              type: 'job_reminder_day_before',
              channel: 'sms',
              audience: 'customer',
              source: 'automated',
              recipientName: client.name,
              recipientPhone: client.phone,
              variables: { ...baseVars, client_name: (client.name ?? '').split(/\s+/)[0] },
              jobId: job.id,
              clientId: job.client_id,
            })
            if (r.status === 'sent') summary.day_before.customer_sent++
            else                     summary.day_before.customer_skipped++
          }
        }

        // ── Contractor ──────────────────────────────────────────
        if (job.contractor_id && job.contractors) {
          const contractor = job.contractors as unknown as { full_name: string | null; phone: string | null }
          const { count: alreadySent } = await supabase
            .from('notification_logs')
            .select('id', { count: 'exact', head: true })
            .eq('type', 'job_reminder_day_before')
            .eq('audience', 'contractor')
            .eq('related_job_id', job.id)
            .eq('status', 'sent')
            .gte('created_at', todayStartIso)
          if ((alreadySent ?? 0) > 0) {
            summary.day_before.contractor_skipped++
          } else {
            const r = await sendNotification(supabase, {
              type: 'job_reminder_day_before',
              channel: 'sms',
              audience: 'contractor',
              source: 'automated',
              recipientName: contractor.full_name,
              recipientPhone: contractor.phone,
              variables: { ...baseVars, contractor_name: (contractor.full_name ?? '').split(/\s+/)[0] },
              jobId: job.id,
              contractorId: job.contractor_id,
            })
            if (r.status === 'sent') summary.day_before.contractor_sent++
            else                     summary.day_before.contractor_skipped++
          }
        }
      }
    }
  } catch (e) {
    summary.errors.push(`day_before: ${(e as Error).message}`)
  }

  // ════ Task C — Confirm-hours reminders ═════════════════
  //
  // Nudges a contractor to confirm a FINISHED job went to plan. Without this,
  // pay is approved with no signal from the person who did the work — which is
  // how $4,068 across 21 completed jobs came to sit unapproved, some since May.
  //
  // Iterates job_workers, NOT jobs.contractor_id: assignment lives in
  // job_workers, so on a two-cleaner job BOTH cleaners are asked, each about
  // their own allocated share.
  //
  // No upper age limit — an unanswered job from last week still gets chased.
  // Same-day, per-worker dedupe via notification_logs, matching Task A.
  try {
    const today = nzDateString(0)

    const { data: rows, error: rowsErr } = await supabase
      .from('job_workers')
      .select(`
        contractor_id, hours_allocated, extra_hours, extra_hours_status,
        hours_confirmed_status,
        contractors ( full_name, phone ),
        jobs!inner ( id, job_number, title, address, scheduled_date, scheduled_time, status, deleted_at )
      `)
      .eq('hours_confirmed_status', 'unconfirmed')
      .in('jobs.status', ['completed', 'invoiced'])
      .is('jobs.deleted_at', null)
      .lte('jobs.scheduled_date', today)
      // Go-live cutoff: pre-2026-09-30 work was settled outside the portal.
      .gte('jobs.scheduled_date', CONFIRMATION_START_DATE)

    if (rowsErr) {
      summary.errors.push(`confirm_hours query: ${rowsErr.message}`)
    } else if (rows) {
      summary.confirm_hours.workers_scanned = rows.length

      for (const row of rows) {
        const job = row.jobs as unknown as {
          id: string; job_number: string; title: string | null; address: string | null
          scheduled_date: string | null; scheduled_time: string | null; status: string
        } | null
        const contractor = row.contractors as unknown as
          { full_name: string | null; phone: string | null } | null
        if (!job || !contractor || !row.contractor_id) { summary.confirm_hours.skipped++; continue }

        // Shared with the portal + the contractor card so every surface shows
        // the same figure: their own share, plus any ADMIN-APPROVED adjustment.
        const hours = hoursToConfirm({
          jobId: job.id,
          contractorId: row.contractor_id as string,
          hoursAllocated: (row.hours_allocated as number | null) ?? null,
          hoursConfirmedStatus: 'unconfirmed',
          extraHours: (row.extra_hours as number | null) ?? null,
          extraHoursStatus: (row.extra_hours_status as string | null) ?? null,
        })

        const { count: alreadySent } = await supabase
          .from('notification_logs')
          .select('id', { count: 'exact', head: true })
          .eq('type', 'confirm_hours')
          .eq('audience', 'contractor')
          .eq('related_job_id', job.id)
          .eq('related_contractor_id', row.contractor_id)
          .eq('status', 'sent')
          .gte('created_at', todayStartIso)
        if ((alreadySent ?? 0) > 0) { summary.confirm_hours.skipped++; continue }

        const r = await sendNotification(supabase, {
          type: 'confirm_hours',
          channel: 'sms',
          audience: 'contractor',
          source: 'automated',
          recipientName: contractor.full_name,
          recipientPhone: contractor.phone,
          variables: {
            contractor_name: (contractor.full_name ?? '').split(/\s+/)[0],
            job_title:       job.title ?? job.job_number,
            job_number:      job.job_number,
            site_address:    job.address ?? '',
            scheduled_date:  job.scheduled_date ? fmtDateNZ(job.scheduled_date) : '',
            scheduled_time:  job.scheduled_time ?? '',
            allowed_hours:   hours != null ? String(hours) : '',
            job_link:        `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/contractor/jobs/${job.id}`,
            business_name:   BUSINESS_NAME,
            business_phone:  BUSINESS_PHONE,
          },
          jobId: job.id,
          contractorId: row.contractor_id as string,
        })
        if (r.status === 'sent') summary.confirm_hours.sent++
        else                     summary.confirm_hours.skipped++
      }
    }
  } catch (e) {
    summary.errors.push(`confirm_hours: ${(e as Error).message}`)
  }

  // ════ Task B — Overdue invoice reminders ═══════════════════════
  try {
    const today = nzDateString(0)
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''

    const { data: invoices, error: invErr } = await supabase
      .from('invoices')
      .select(`
        id, invoice_number, due_date, base_price, discount, share_token, client_id, deleted_at,
        invoice_items ( price ),
        clients ( name, phone )
      `)
      .eq('status', 'sent')
      .lt('due_date', today)
      .is('deleted_at', null)

    if (invErr) {
      summary.errors.push(`overdue query: ${invErr.message}`)
    } else if (invoices) {
      summary.overdue.invoices_scanned = invoices.length
      const nowMs = Date.now()

      // What each invoice still owes, worked out exactly as the email
      // reminders do: including GST, net of part payments. An invoice that is
      // not in this list is not chased by text (nothing left to pay, being
      // collected by direct debit, or a test record).
      const owing = smsAmountsOwing(await loadReminderCandidates(supabase, today))
      // Every chase of these invoices — reminder emails and statements as well
      // as texts — so a text never lands within 7 days of any of them.
      const lastChase = lastChaseByInvoice(await loadChases(supabase, invoices.map((i) => i.id as string)))

      for (const inv of invoices) {
        if (!inv.client_id || !inv.clients) {
          summary.overdue.skipped++
          continue
        }
        const amountOwing = owing.get(inv.id)
        if (!amountOwing) {
          summary.overdue.skipped++
          continue
        }

        // Cadence is derived entirely from notification_logs.
        const { data: priors } = await supabase
          .from('notification_logs')
          .select('sent_at')
          .eq('type', 'payment_reminder')
          .eq('related_invoice_id', inv.id)
          .eq('status', 'sent')
          .order('sent_at', { ascending: false })

        const priorCount = priors?.length ?? 0
        if (priorCount >= 3) {
          summary.overdue.skipped++
          continue
        }

        const dueMs       = new Date(inv.due_date + 'T00:00:00Z').getTime()
        const daysOverdue = Math.floor((nowMs - dueMs) / 86400000)

        let shouldSend = false
        if (priorCount === 0) {
          // 3+ days overdue, but under 30 — see FIRST_TEXT_MAX_DAYS_OVERDUE.
          shouldSend = firstTextDue(daysOverdue)
        } else {
          const lastSent = priors?.[0]?.sent_at
          if (lastSent) {
            const daysSinceLast = Math.floor((nowMs - new Date(lastSent).getTime()) / 86400000)
            shouldSend = daysSinceLast >= 7
          }
        }
        // Reminders go at least 7 days apart, whichever way they were sent.
        const lastAny = lastChase.get(inv.id)
        if (shouldSend && lastAny && daysSinceChase(lastAny.at, today) < MIN_DAYS_BETWEEN_REMINDERS) shouldSend = false
        if (!shouldSend) {
          summary.overdue.skipped++
          continue
        }

        const client = inv.clients as unknown as { name: string | null; phone: string | null }

        const invoiceLink = inv.share_token && siteUrl
          ? `${siteUrl}/share/invoice/${inv.share_token}`
          : ''

        const r = await sendNotification(supabase, {
          type: 'payment_reminder',
          channel: 'sms',
          audience: 'customer',
          source: 'automated',
          recipientName: client.name,
          recipientPhone: client.phone,
          variables: {
            client_name:    (client.name ?? '').split(/\s+/)[0],
            invoice_number: inv.invoice_number,
            invoice_total:  amountOwing,
            due_date:       fmtFullDateNZ(inv.due_date),
            invoice_link:   invoiceLink,
            business_name:  BUSINESS_NAME,
            business_phone: BUSINESS_PHONE,
          },
          clientId:  inv.client_id,
          invoiceId: inv.id,
        })
        if (r.status === 'sent') summary.overdue.sent++
        else                     summary.overdue.skipped++
      }
    }
  } catch (e) {
    summary.errors.push(`overdue: ${(e as Error).message}`)
  }

  // ════ Task D — Contractor statement reminders — RETIRED ════════
  // (Phase 2, 2026-08-17) These chased contractors to review and confirm an
  // issued statement before payment. That gate no longer exists: pay flows
  // straight from approved work to a remittance, so there is nothing to chase.
  //
  // Hard-disabled here rather than left on its workforce-setting gate, so that
  // flipping enable_contractor_statement_reminders on can never email
  // contractors about a retired workflow. The reminder helpers remain in
  // src/lib/contractor-statement-reminder*.ts with no caller.
  //
  // Never sent in production: 0 statement notifications exist. The summary key
  // is kept (retired: true) so the cron response shape stays stable for
  // anything reading it.
  ;(summary as typeof summary & { statement_reminders?: unknown }).statement_reminders = {
    retired: true, enabled: false, scanned: 0, sent: 0, skipped: 0, failed: 0,
  }

  // ════ Task G — Accounts to-do email (internal, Mon + Thu) ═════════
  // Carol's twice-weekly list, built from the shared task list
  // (lib/accounts-tasks) so it matches the portal exactly. Silent only when
  // the list is genuinely empty; if part of it couldn't load the email says
  // so, and if none of it could, Mike gets a "couldn't be built" email rather
  // than silence. At most once per ~day even if the cron is re-run by hand.
  const todoSummary = {
    weekday: false, listed: 0, sent: false, failed_build: false,
    problems: [] as string[], skipped_reason: null as string | null,
  }
  ;(summary as typeof summary & { accounts_todo?: unknown }).accounts_todo = todoSummary
  try {
    const today = nzToday()
    const nzWeekday = new Date(`${today}T12:00:00Z`).getUTCDay()
    todoSummary.weekday = ACCOUNTS_TODO_WEEKDAYS.includes(nzWeekday)
    if (!todoSummary.weekday) {
      todoSummary.skipped_reason = 'not a send day'
    } else {
      const { list, email } = await loadAccountsTodoEmail(supabase, today)
      todoSummary.problems = list.problems.map((p) => `${p.section}: ${p.detail ?? p.message}`)
      if (list.problems.length > 0) summary.errors.push(`accounts_todo: ${todoSummary.problems.join('; ')}`)
      if (!email) {
        todoSummary.skipped_reason = 'nothing to do'
      } else {
        todoSummary.listed = email.count
        todoSummary.failed_build = email.failed
        const since = new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString()
        const { count: alreadySent } = await supabase
          .from('audit_log')
          .select('id', { count: 'exact', head: true })
          .eq('action', ACCOUNTS_TODO_SENT_ACTION)
          .gte('created_at', since)
        if ((alreadySent ?? 0) > 0) {
          todoSummary.skipped_reason = 'already sent today'
        } else {
          await sendInternalEmail({ to: email.to, subject: email.subject, html: email.html, text: email.text })
          todoSummary.sent = true
          await supabase.from('audit_log').insert({
            actor_id: null,
            actor_role: 'system',
            action: ACCOUNTS_TODO_SENT_ACTION,
            entity_table: 'invoices',
            entity_id: null,
            before: null,
            after: { listed: email.count, to: email.to, subject: email.subject, failed_build: email.failed, problems: todoSummary.problems },
          })
        }
      }
    }
  } catch (e) {
    summary.errors.push(`accounts_todo: ${(e as Error).message}`)
  }

  return NextResponse.json({ ok: summary.errors.length === 0, summary })
}

export async function POST(request: NextRequest) { return runDaily(request) }
export async function GET (request: NextRequest) { return runDaily(request) }
