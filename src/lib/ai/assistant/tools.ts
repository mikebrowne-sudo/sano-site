// Sano AI assistant — the only things it can do.
//
// Each tool is a small, read-only question the portal already knows how to
// answer. The model picks a tool and arguments; this file validates the
// arguments and runs the query through the SIGNED-IN USER'S database
// session, so row-level security applies exactly as it does when they use
// the portal by hand. There is no tool that writes, sends or deletes, and
// no way to run arbitrary SQL.
//
// What is deliberately NOT returned to the model: email addresses, phone
// numbers, free-text notes, access instructions, alarm or lockbox details,
// bank details, pay rates and anything about payroll.

import type { SupabaseClient } from '@supabase/supabase-js'
import { searchPortal } from '@/lib/portal-search'
import { loadReminderCandidates } from '@/lib/invoice-reminder-candidates'
import { loadAccountsTasks } from '@/lib/accounts-tasks/load'
import { describeTask } from '@/lib/accounts-tasks/describe'
import { ACCOUNTS_LIST_PATH, taskPath } from '@/lib/accounts-tasks/links'
import { invoiceBalanceDue, invoiceTotalInclGst, loadAllocatedByInvoice, type InvoiceAmountFields } from '@/lib/invoice-balance'
import { nzToday } from '@/lib/nz-date'
import type { ToolSpec } from '../openai'
import type { PageContext, RecordType } from './context'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SB = SupabaseClient<any, any, any>

export interface AssistantLink { label: string; href: string }

export interface ToolOutcome {
  /** Compact result for the model. Treated as data, never as instructions. */
  data: unknown
  /** Records this result mentions, for the user to open. */
  links: AssistantLink[]
}

export interface ToolRunContext {
  supabase: SB
  today: string
  page: PageContext
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const YMD_RE = /^\d{4}-\d{2}-\d{2}$/
const money = (n: number) => Math.round(n * 100) / 100
const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? (v[0] ?? null) : (v ?? null))
const clientName = (c: { name?: string | null; company_name?: string | null } | null) =>
  c?.company_name?.trim() || c?.name?.trim() || null

const HREF: Record<RecordType, (id: string) => string> = {
  job: (id) => `/portal/jobs/${id}`,
  invoice: (id) => `/portal/invoices/${id}`,
  quote: (id) => `/portal/quotes/${id}`,
  client: (id) => `/portal/clients/${id}`,
}

function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

// ── Tools ─────────────────────────────────────────────────────────────

async function searchRecords(args: Record<string, unknown>, ctx: ToolRunContext): Promise<ToolOutcome> {
  const query = String(args.query ?? '').trim().slice(0, 80)
  if (query.length < 2) return { data: { error: 'Give at least 2 characters to search for.' }, links: [] }
  const groups = await searchPortal(ctx.supabase, query, { limit: 6 })
  const allowed = new Set(['quote', 'job', 'invoice', 'client'])
  const items = groups.filter((g) => allowed.has(g.type)).flatMap((g) => g.items)
  return {
    data: { query, matches: items.map((i) => ({ type: i.type, id: i.id, title: i.title, detail: i.subtitle, extra: i.meta })) },
    links: items.map((i) => ({ label: i.title, href: i.href })),
  }
}

async function jobsBetween(args: Record<string, unknown>, ctx: ToolRunContext): Promise<ToolOutcome> {
  const from = YMD_RE.test(String(args.from)) ? String(args.from) : ctx.today
  let to = YMD_RE.test(String(args.to)) ? String(args.to) : from
  if (to < from) to = from
  if (to > addDays(from, 31)) to = addDays(from, 31)
  const { data, error } = await ctx.supabase
    .from('jobs')
    .select('id, job_number, title, address, scheduled_date, scheduled_time, status, allowed_hours, assigned_to, clients ( name, company_name ), contractors ( full_name )')
    .is('deleted_at', null).eq('is_test', false)
    .gte('scheduled_date', from).lte('scheduled_date', to)
    .order('scheduled_date', { ascending: true }).limit(60)
  if (error) return { data: { error: 'Could not load jobs.' }, links: [] }
  const rows = (data ?? []) as Record<string, unknown>[]
  return {
    data: {
      from, to, count: rows.length,
      note: 'These are known bookings only. They do not show who is available: a person with no booking may still be unavailable.',
      jobs: rows.map((j) => ({
        number: j.job_number, title: j.title, customer: clientName(one(j.clients as never)), address: j.address,
        date: j.scheduled_date, time: j.scheduled_time || 'time not set', status: j.status, hours: j.allowed_hours,
        assigned_to: one(j.contractors as { full_name: string | null } | null)?.full_name || j.assigned_to || 'nobody assigned',
      })),
    },
    links: rows.map((j) => ({ label: `${j.job_number}${j.title ? ` · ${j.title}` : ''}`, href: HREF.job(String(j.id)) })),
  }
}

async function overdueInvoices(_args: Record<string, unknown>, ctx: ToolRunContext): Promise<ToolOutcome> {
  const list = await loadReminderCandidates(ctx.supabase, ctx.today)
  const rows = list.slice(0, 40)
  return {
    data: {
      count: list.length,
      total_owing_incl_gst: money(list.reduce((s, c) => s + c.amountDue, 0)),
      note: 'Amounts are what is still owing, including GST and net of part payments. Invoices being collected by direct debit are left out.',
      invoices: rows.map((c) => ({ number: c.invoiceNumber, customer: c.clientName, owing: money(c.amountDue), due_date: c.dueDate, days_overdue: c.daysOverdue, reminders_sent: c.sentCount })),
    },
    links: [{ label: 'Accounts to-do', href: ACCOUNTS_LIST_PATH }, ...rows.map((c) => ({ label: c.invoiceNumber, href: HREF.invoice(c.invoiceId) }))],
  }
}

async function accountsTodo(_args: Record<string, unknown>, ctx: ToolRunContext): Promise<ToolOutcome> {
  const list = await loadAccountsTasks(ctx.supabase, ctx.today)
  if (!list.dataVisible) return { data: { error: 'The accounts data could not be read for this login.' }, links: [{ label: 'Accounts to-do', href: ACCOUNTS_LIST_PATH }] }
  const tasks = list.tasks.slice(0, 25)
  return {
    data: {
      summary: list.summary,
      could_not_load: list.problems.map((p) => p.message),
      waiting_for_follow_up: list.waiting.length,
      tasks: tasks.map((t) => {
        const d = describeTask(t)
        return { what: d.what, title: d.title, detail: d.line, amount: d.amount, group: t.group, age_days: t.ageDays }
      }),
      more_not_shown: Math.max(0, list.tasks.length - tasks.length),
    },
    links: [
      { label: 'Accounts to-do', href: ACCOUNTS_LIST_PATH },
      ...tasks.map((t) => ({ label: describeTask(t).title, href: taskPath(t) })),
    ],
  }
}

async function recordDetails(args: Record<string, unknown>, ctx: ToolRunContext): Promise<ToolOutcome> {
  // "this" = the record the user has open.
  const type = (['job', 'invoice', 'quote', 'client'] as const).find((t) => t === args.type) ?? ctx.page.record?.type
  const id = UUID_RE.test(String(args.id)) ? String(args.id) : ctx.page.record?.id
  if (!type || !id) return { data: { error: 'No record was given and the user is not on a record page. Use search_records first.' }, links: [] }
  const sb = ctx.supabase

  if (type === 'job') {
    const { data: j } = await sb.from('jobs')
      .select('id, job_number, title, description, address, scheduled_date, scheduled_time, status, payment_status, allowed_hours, job_price, assigned_to, completed_at, invoice_id, quote_id, client_id, clients ( name, company_name ), contractors ( full_name )')
      .eq('id', id).maybeSingle()
    if (!j) return { data: { error: 'That job was not found.' }, links: [] }
    const r = j as Record<string, unknown>
    const links: AssistantLink[] = [{ label: String(r.job_number), href: HREF.job(id) }]
    if (r.client_id) links.push({ label: clientName(one(r.clients as never)) ?? 'Customer', href: HREF.client(String(r.client_id)) })
    if (r.invoice_id) links.push({ label: 'Linked invoice', href: HREF.invoice(String(r.invoice_id)) })
    return {
      data: {
        type: 'job', number: r.job_number, title: r.title, description: String(r.description ?? '').slice(0, 600) || null,
        customer: clientName(one(r.clients as never)), address: r.address, date: r.scheduled_date, time: r.scheduled_time || 'time not set',
        status: r.status, payment_status: r.payment_status, hours_allowed: r.allowed_hours, job_price_dollars: r.job_price,
        assigned_to: one(r.contractors as { full_name: string | null } | null)?.full_name || r.assigned_to || 'nobody assigned',
        completed_at: r.completed_at, has_invoice: !!r.invoice_id, from_quote: !!r.quote_id,
      },
      links,
    }
  }

  if (type === 'invoice') {
    const { data: i } = await sb.from('invoices')
      .select('id, invoice_number, status, date_issued, due_date, date_paid, service_address, service_description, base_price, discount, gst_included, payment_type, job_id, client_id, deleted_at, invoice_items ( price ), clients ( name, company_name )')
      .eq('id', id).maybeSingle()
    if (!i) return { data: { error: 'That invoice was not found.' }, links: [] }
    const r = i as Record<string, unknown>
    const allocated = (await loadAllocatedByInvoice(sb, [id])).get(id) ?? 0
    const total = invoiceTotalInclGst(r as unknown as InvoiceAmountFields)
    const owing = r.status === 'paid' ? 0 : invoiceBalanceDue(r as unknown as InvoiceAmountFields, allocated)
    const overdue = r.status === 'sent' && typeof r.due_date === 'string' && r.due_date < ctx.today
    const links: AssistantLink[] = [{ label: String(r.invoice_number), href: HREF.invoice(id) }]
    if (r.client_id) links.push({ label: clientName(one(r.clients as never)) ?? 'Customer', href: HREF.client(String(r.client_id)) })
    if (r.job_id) links.push({ label: 'Linked job', href: HREF.job(String(r.job_id)) })
    return {
      data: {
        type: 'invoice', number: r.invoice_number, customer: clientName(one(r.clients as never)),
        status: r.deleted_at ? 'archived' : overdue ? 'sent, overdue' : r.status,
        issued: r.date_issued, due: r.due_date, paid_on: r.date_paid, address: r.service_address,
        description: String(r.service_description ?? '').slice(0, 400) || null,
        total_incl_gst: money(total), received_so_far: money(allocated), still_owing: money(owing),
        gst: r.gst_included ? 'price includes GST' : 'GST added on top',
      },
      links,
    }
  }

  if (type === 'quote') {
    const { data: q } = await sb.from('quotes')
      .select('id, quote_number, status, date_issued, valid_until, service_address, generated_scope, base_price, discount, gst_included, client_id, quote_items ( price ), clients ( name, company_name )')
      .eq('id', id).maybeSingle()
    if (!q) return { data: { error: 'That quote was not found.' }, links: [] }
    const r = q as Record<string, unknown>
    const items = ((r.quote_items ?? []) as { price: number | null }[]).reduce((s, x) => s + (x.price ?? 0), 0)
    const line = Math.max(0, Number(r.base_price ?? 0) - Number(r.discount ?? 0) + items)
    const links: AssistantLink[] = [{ label: String(r.quote_number), href: HREF.quote(id) }]
    if (r.client_id) links.push({ label: clientName(one(r.clients as never)) ?? 'Customer', href: HREF.client(String(r.client_id)) })
    return {
      data: {
        type: 'quote', number: r.quote_number, customer: clientName(one(r.clients as never)), status: r.status,
        issued: r.date_issued, valid_until: r.valid_until, address: r.service_address,
        price: money(line), gst: r.gst_included ? 'price includes GST' : 'GST added on top',
        scope: String(r.generated_scope ?? '').slice(0, 600) || null,
      },
      links,
    }
  }

  const { data: c } = await sb.from('clients')
    .select('id, name, company_name, service_address, client_type, payment_type, payment_terms, is_archived')
    .eq('id', id).maybeSingle()
  if (!c) return { data: { error: 'That customer was not found.' }, links: [] }
  const r = c as Record<string, unknown>
  return {
    data: {
      type: 'customer', name: r.name, company: r.company_name, address: r.service_address, kind: r.client_type,
      pays: r.payment_type, terms: r.payment_terms, archived: !!r.is_archived,
      hint: 'Use customer_history for their jobs, invoices and quotes.',
    },
    links: [{ label: clientName(r as never) ?? 'Customer', href: HREF.client(id) }],
  }
}

async function customerHistory(args: Record<string, unknown>, ctx: ToolRunContext): Promise<ToolOutcome> {
  const id = UUID_RE.test(String(args.client_id)) ? String(args.client_id)
    : ctx.page.record?.type === 'client' ? ctx.page.record.id : null
  if (!id) return { data: { error: 'Give a customer id. Use search_records to find the customer first.' }, links: [] }
  const address = String(args.address_contains ?? '').trim().replace(/[,()"\\%]/g, ' ').slice(0, 60)
  const sb = ctx.supabase
  let jobs = sb.from('jobs').select('id, job_number, title, address, scheduled_date, status').eq('client_id', id).is('deleted_at', null).eq('is_test', false).order('scheduled_date', { ascending: false, nullsFirst: false }).limit(15)
  if (address) jobs = jobs.ilike('address', `%${address}%`)
  let invoices = sb.from('invoices').select('id, invoice_number, status, date_issued, due_date, date_paid, service_address, base_price, discount, gst_included, invoice_items ( price )').eq('client_id', id).is('deleted_at', null).eq('is_test', false).order('created_at', { ascending: false }).limit(15)
  if (address) invoices = invoices.ilike('service_address', `%${address}%`)
  const quotes = sb.from('quotes').select('id, quote_number, status, date_issued, service_address').eq('client_id', id).is('deleted_at', null).eq('is_test', false).order('created_at', { ascending: false }).limit(8)
  const [j, i, q, c] = await Promise.all([jobs, invoices, quotes, sb.from('clients').select('name, company_name').eq('id', id).maybeSingle()])
  const jr = (j.data ?? []) as Record<string, unknown>[]
  const ir = (i.data ?? []) as Record<string, unknown>[]
  const qr = (q.data ?? []) as Record<string, unknown>[]
  return {
    data: {
      customer: clientName(c.data as never), address_filter: address || null,
      note: 'Most recent first. Up to 15 jobs, 15 invoices and 8 quotes are shown.',
      jobs: jr.map((x) => ({ number: x.job_number, title: x.title, address: x.address, date: x.scheduled_date, status: x.status })),
      invoices: ir.map((x) => ({ number: x.invoice_number, status: x.status, issued: x.date_issued, due: x.due_date, paid_on: x.date_paid, address: x.service_address, total_incl_gst: money(invoiceTotalInclGst(x as unknown as InvoiceAmountFields)) })),
      quotes: qr.map((x) => ({ number: x.quote_number, status: x.status, issued: x.date_issued, address: x.service_address })),
    },
    links: [
      { label: clientName(c.data as never) ?? 'Customer', href: HREF.client(id) },
      ...jr.map((x) => ({ label: String(x.job_number), href: HREF.job(String(x.id)) })),
      ...ir.map((x) => ({ label: String(x.invoice_number), href: HREF.invoice(String(x.id)) })),
      ...qr.map((x) => ({ label: String(x.quote_number), href: HREF.quote(String(x.id)) })),
    ],
  }
}

async function invoicedInMonth(args: Record<string, unknown>, ctx: ToolRunContext): Promise<ToolOutcome> {
  const month = /^\d{4}-\d{2}$/.test(String(args.month)) ? String(args.month) : ctx.today.slice(0, 7)
  const [y, m] = month.split('-').map(Number)
  const from = `${month}-01`
  const to = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`
  const cols = 'id, base_price, discount, gst_included, invoice_items ( price )'
  const base = () => ctx.supabase.from('invoices').select(cols).is('deleted_at', null).eq('is_test', false)
  const [issued, paid] = await Promise.all([
    base().in('status', ['sent', 'paid']).gte('date_issued', from).lt('date_issued', to).limit(2000),
    base().eq('status', 'paid').gte('date_paid', from).lt('date_paid', to).limit(2000),
  ])
  if (issued.error || paid.error) return { data: { error: 'Could not load invoices for that month.' }, links: [] }
  const sum = (rows: unknown[]) => money(rows.reduce((s: number, r) => s + invoiceTotalInclGst(r as InvoiceAmountFields), 0))
  return {
    data: {
      month,
      invoices_issued: { count: issued.data?.length ?? 0, total_incl_gst: sum(issued.data ?? []) },
      payments_recorded: { count: paid.data?.length ?? 0, total_incl_gst: sum(paid.data ?? []) },
      note: '"Issued" counts invoices sent with an issue date in the month (drafts are not counted). "Payments recorded" counts invoices marked paid in the month. Both include GST. Say which figure you are quoting.',
    },
    links: [{ label: 'Reports', href: '/portal/reports' }],
  }
}

// ── Registry ──────────────────────────────────────────────────────────

interface Tool { spec: ToolSpec; run: (args: Record<string, unknown>, ctx: ToolRunContext) => Promise<ToolOutcome> }

const obj = (properties: Record<string, unknown>, required: string[] = []) => ({ type: 'object', properties, required, additionalProperties: false })

export const ASSISTANT_TOOLS: Tool[] = [
  { spec: { name: 'search_records', description: 'Find customers, jobs, invoices or quotes by name, number or address. Returns ids to use with the other tools.', parameters: obj({ query: { type: 'string', description: 'Name, document number (e.g. INV-0123) or part of an address.' } }, ['query']) }, run: searchRecords },
  { spec: { name: 'jobs_between', description: 'Jobs booked between two dates (inclusive, at most 31 days). Use for today, tomorrow, this week, next week, or what a cleaner is booked on. Shows bookings only, never availability.', parameters: obj({ from: { type: 'string', description: 'YYYY-MM-DD' }, to: { type: 'string', description: 'YYYY-MM-DD' } }, ['from', 'to']) }, run: jobsBetween },
  { spec: { name: 'overdue_invoices', description: 'Sent invoices that are past their due date, with what is still owing on each.', parameters: obj({}) }, run: overdueInvoices },
  { spec: { name: 'accounts_todo', description: 'The Accounts to-do list: drafts to send, completed jobs not invoiced, customers to chase, and items to check. Use for "what needs doing", "what is unbilled", "what needs attention".', parameters: obj({}) }, run: accountsTodo },
  { spec: { name: 'record_details', description: 'Details of one job, invoice, quote or customer, including payment status and what is owing on an invoice. Leave both arguments out to get the record the user currently has open.', parameters: obj({ type: { type: 'string', enum: ['job', 'invoice', 'quote', 'client'] }, id: { type: 'string', description: 'The id from search_records.' } }) }, run: recordDetails },
  { spec: { name: 'customer_history', description: 'A customer\'s recent jobs, invoices and quotes. Add address_contains to see the history of work at one property.', parameters: obj({ client_id: { type: 'string' }, address_contains: { type: 'string', description: 'Part of a street address, e.g. "24 Smith".' } }) }, run: customerHistory },
  { spec: { name: 'invoiced_in_month', description: 'Totals for a calendar month: invoices issued, and payments recorded.', parameters: obj({ month: { type: 'string', description: 'YYYY-MM. Leave out for the current month.' } }) }, run: invoicedInMonth },
]

export const ASSISTANT_TOOL_SPECS: ToolSpec[] = ASSISTANT_TOOLS.map((t) => t.spec)

/** Run one tool the model asked for. Unknown tools and bad arguments are refused, never guessed. */
export async function runAssistantTool(name: string, rawArgs: string, ctx: ToolRunContext): Promise<ToolOutcome> {
  const tool = ASSISTANT_TOOLS.find((t) => t.spec.name === name)
  if (!tool) return { data: { error: `There is no tool called ${name}.` }, links: [] }
  let args: Record<string, unknown> = {}
  try {
    const parsed = JSON.parse(rawArgs || '{}')
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) args = parsed as Record<string, unknown>
  } catch {
    return { data: { error: 'The arguments were not valid.' }, links: [] }
  }
  try {
    return await tool.run(args, ctx)
  } catch {
    return { data: { error: 'That information could not be loaded just now.' }, links: [] }
  }
}

export function toolRunContext(supabase: SB, page: PageContext): ToolRunContext {
  return { supabase, today: nzToday(), page }
}
