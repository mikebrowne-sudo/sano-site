import { NextRequest, NextResponse } from 'next/server'
import { supabaseUrl } from '@/lib/test-env'
import { Resend } from '@/lib/resend-client'
import { getStripe } from '@/lib/stripe'
import { createClient } from '@supabase/supabase-js'
import { stampJobCompleteOnPaidInvoice } from '@/lib/job-paid-complete'
import { addCardFeeLine, applyQuoteCardPayment, CARD_FEE_LABEL } from '@/lib/card-payments'
import { invoiceBalanceDue, loadAllocatedByInvoice, type InvoiceAmountFields } from '@/lib/invoice-balance'
import { nzToday } from '@/lib/nz-date'
import { notifyAutopayFailure } from '@/lib/autopay'
import { decodePlanMetadata } from '@/lib/statement-pay'
import Stripe from 'stripe'

function getServerSupabase() {
  return createClient(
    supabaseUrl(),
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  )
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  const stripe = getStripe()
  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('[stripe-webhook] Signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  // ── Automatic payments (NZ direct debit) ──────────────────────────────────
  // Setup finished: save the client's bank account + direct debit authority.
  if (event.type === 'checkout.session.completed'
    && (event.data.object as Stripe.Checkout.Session).mode === 'setup'
    && (event.data.object as Stripe.Checkout.Session).metadata?.kind === 'autopay_setup') {
    const session = event.data.object as Stripe.Checkout.Session
    const clientId = session.metadata?.client_id
    const setupIntentId = typeof session.setup_intent === 'string' ? session.setup_intent : session.setup_intent?.id
    if (!clientId || !setupIntentId) return NextResponse.json({ received: true })
    const si = await stripe.setupIntents.retrieve(setupIntentId)
    const pm = typeof si.payment_method === 'string' ? si.payment_method : si.payment_method?.id
    if (!pm) {
      console.error('[stripe-webhook] autopay setup finished without a payment method', setupIntentId)
      return NextResponse.json({ received: true })
    }
    const supabase = getServerSupabase()
    const { error } = await supabase.from('clients').update({
      stripe_customer_id: (typeof session.customer === 'string' ? session.customer : session.customer?.id) ?? undefined,
      autopay_payment_method_id: pm,
      autopay_status: 'active',
      autopay_setup_at: new Date().toISOString(),
    }).eq('id', clientId)
    if (error) {
      console.error('[stripe-webhook] Failed to save autopay setup:', error.message)
      return NextResponse.json({ error: 'Failed to save setup' }, { status: 500 })
    }
    await supabase.from('audit_log').insert({
      actor_id: null, actor_role: 'system', action: 'client.autopay_activated',
      entity_table: 'clients', entity_id: clientId, before: null, after: { payment_method: pm },
    })
    console.log(`[stripe-webhook] Autopay activated for client ${clientId}`)
    return NextResponse.json({ received: true })
  }

  // A direct debit cleared: the invoice is paid.
  if (event.type === 'payment_intent.succeeded' && (event.data.object as Stripe.PaymentIntent).metadata?.kind === 'autopay') {
    const pi = event.data.object as Stripe.PaymentIntent
    const invoiceId = pi.metadata?.invoice_id
    if (!invoiceId) return NextResponse.json({ received: true })
    const supabase = getServerSupabase()
    // Same idempotency rule as card payments: only flip an unpaid invoice.
    const { data: flipped, error } = await supabase
      .from('invoices')
      .update({ status: 'paid', date_paid: nzToday(), stripe_payment_intent_id: pi.id, autopay_status: 'succeeded', autopay_error: null })
      .eq('id', invoiceId)
      .neq('status', 'paid')
      .select('id')
    if (error) {
      console.error('[stripe-webhook] Failed to record direct debit:', error.message)
      return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 })
    }
    if ((flipped ?? []).length > 0) {
      await supabase.from('audit_log').insert({
        actor_id: null, actor_role: 'system', action: 'invoice.paid_by_direct_debit',
        entity_table: 'invoices', entity_id: invoiceId, before: null,
        after: { payment_intent: pi.id, amount: (pi.amount_received ?? pi.amount) / 100 },
      })
      // Paid by saved card: the 2.5% card fee becomes a line (first delivery only).
      await addCardFeeLine(supabase, invoiceId, Number(pi.metadata?.card_fee_item_price ?? 0))
      await stampJobCompleteOnPaidInvoice(supabase, invoiceId)
      console.log(`[stripe-webhook] ${pi.metadata?.invoice_number} paid by direct debit`)
    } else {
      await supabase.from('invoices').update({ autopay_status: 'succeeded' }).eq('id', invoiceId)
      // Already paid by a DIFFERENT payment (card / statement): the debit has
      // collected it twice. Same rule as a duplicate card payment — alert.
      const { data: inv } = await supabase.from('invoices').select('invoice_number, stripe_payment_intent_id').eq('id', invoiceId).maybeSingle()
      if (inv && inv.stripe_payment_intent_id && inv.stripe_payment_intent_id !== pi.id) {
        const amount = ((pi.amount_received ?? pi.amount) / 100).toFixed(2)
        await supabase.from('audit_log').insert({
          actor_id: null, actor_role: 'system', action: 'invoice.duplicate_direct_debit',
          entity_table: 'invoices', entity_id: invoiceId, before: { stripe_payment_intent_id: inv.stripe_payment_intent_id },
          after: { duplicate_payment_intent: pi.id, amount },
        })
        const notify = process.env.SANO_NOTIFY_EMAIL
        if (notify) {
          try {
            await new Resend(process.env.RESEND_API_KEY).emails.send({
              from: 'Sano <noreply@sano.nz>',
              to: notify,
              subject: `Duplicate payment on ${inv.invoice_number}: refund needed`,
              html: `<p>Invoice <strong>${inv.invoice_number}</strong> was already paid, but the automatic direct debit has also collected <strong>$${amount}</strong> (payment ${pi.id}).</p><p>Please refund it in the Stripe dashboard: Payments → find ${pi.id} → Refund.</p>`,
            })
          } catch (e) {
            console.error('[stripe-webhook] duplicate direct debit alert failed', e)
          }
        }
      }
    }
    return NextResponse.json({ received: true })
  }

  // A direct debit failed (insufficient funds, closed account, authority cancelled).
  if (event.type === 'payment_intent.payment_failed' && (event.data.object as Stripe.PaymentIntent).metadata?.kind === 'autopay') {
    const pi = event.data.object as Stripe.PaymentIntent
    const invoiceId = pi.metadata?.invoice_id
    if (!invoiceId) return NextResponse.json({ received: true })
    const reason = pi.last_payment_error?.message ?? 'The bank declined the direct debit.'
    const supabase = getServerSupabase()
    await supabase.from('invoices').update({ autopay_status: 'failed', autopay_error: reason }).eq('id', invoiceId).neq('status', 'paid')
    await supabase.from('audit_log').insert({
      actor_id: null, actor_role: 'system', action: 'invoice.direct_debit_failed',
      entity_table: 'invoices', entity_id: invoiceId, before: null, after: { payment_intent: pi.id, reason },
    })
    const { data: inv } = await supabase.from('invoices').select('invoice_number, clients ( name )').eq('id', invoiceId).maybeSingle()
    const clientName = ((inv?.clients as unknown as { name: string | null } | null)?.name) ?? 'Client'
    await notifyAutopayFailure((inv?.invoice_number as string | undefined) ?? pi.metadata?.invoice_number ?? 'invoice', clientName, reason)
    return NextResponse.json({ received: true })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session

    // A completed session is not necessarily a PAID one — an async method (or a
    // session that expired unpaid) also fires this event. Only money actually
    // received may mark an invoice paid.
    if (session.payment_status !== 'paid') {
      console.log('[stripe-webhook] Session completed but not paid:', session.payment_status)
      return NextResponse.json({ received: true })
    }

    // A paid STATEMENT: one card payment covering several invoices. Each
    // invoice is marked paid with the same payment intent and gets its share
    // of the card fee as a line (split fixed at checkout, lib/statement-pay).
    //
    // Safe to redeliver / retry after a partial failure: an invoice already
    // paid by THIS intent still gets its fee line + job stamp (both
    // idempotent). Anything that doesn't match what the customer was shown —
    // paid another way (overpaid), cancelled / archived, or its balance changed
    // since checkout — is NOT flipped; the team is alerted instead.
    if (session.metadata?.kind === 'statement') {
      const parts = decodePlanMetadata(session.metadata as Record<string, string>)
      const intent = (session.payment_intent as string) || null
      const supabase = getServerSupabase()
      const today = nzToday()
      const ids = parts.map((p) => p.invoiceId)
      const [{ data: rows, error: loadErr }, allocated] = await Promise.all([
        supabase
          .from('invoices')
          .select('id, status, deleted_at, stripe_payment_intent_id, base_price, discount, gst_included, invoice_items ( price, label )')
          .in('id', ids),
        loadAllocatedByInvoice(supabase, ids),
      ])
      if (loadErr) {
        console.error('[stripe-webhook] Failed to load statement invoices:', loadErr.message)
        return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 })
      }
      const byId = new Map(((rows ?? []) as Array<Record<string, unknown>>).map((r) => [r.id as string, r]))
      const overpaid: string[] = []
      const mismatched: string[] = []
      for (const p of parts) {
        const r = byId.get(p.invoiceId)
        if (!r) { mismatched.push(`${p.number} (not found)`); continue }
        if (r.status === 'paid') {
          if (intent && r.stripe_payment_intent_id === intent) {
            // Ours, from an earlier delivery: finish anything it didn't get to.
            if (!(await addCardFeeLine(supabase, p.invoiceId, p.feeItemPrice))) return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 })
            await stampJobCompleteOnPaidInvoice(supabase, p.invoiceId)
          } else {
            overpaid.push(`${p.number} ($${(p.balance + p.fee).toFixed(2)})`)
          }
          continue
        }
        // Balance now, ignoring any card-fee line (there shouldn't be one yet).
        const items = ((r.invoice_items ?? []) as Array<{ price: number | null; label: string | null }>).filter((it) => it.label !== CARD_FEE_LABEL)
        const balance = invoiceBalanceDue({ ...(r as InvoiceAmountFields), invoice_items: items }, allocated.get(p.invoiceId) ?? 0)
        if (r.deleted_at || r.status === 'cancelled' || Math.abs(balance - p.balance) > 0.005) {
          mismatched.push(`${p.number} (charged $${p.balance.toFixed(2)}, now ${r.deleted_at || r.status === 'cancelled' ? 'cancelled/archived' : `owes $${balance.toFixed(2)}`})`)
          continue
        }
        const { data: flipped, error } = await supabase
          .from('invoices')
          .update({ status: 'paid', date_paid: today, stripe_payment_intent_id: intent })
          .eq('id', p.invoiceId)
          .neq('status', 'paid')
          .select('id')
        if (error) {
          console.error('[stripe-webhook] Failed to record statement payment:', error.message)
          return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 })
        }
        if ((flipped ?? []).length > 0) {
          if (!(await addCardFeeLine(supabase, p.invoiceId, p.feeItemPrice))) return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 })
          await stampJobCompleteOnPaidInvoice(supabase, p.invoiceId)
        }
      }

      // Record + alert once per payment, not once per webhook delivery.
      const { data: seen } = await supabase
        .from('audit_log')
        .select('id')
        .eq('action', 'statement.paid_by_card')
        .eq('after->>payment_intent', intent ?? '')
        .limit(1)
      if ((seen ?? []).length === 0) {
        await supabase.from('audit_log').insert({
          actor_id: null, actor_role: 'system', action: 'statement.paid_by_card',
          entity_table: 'statements', entity_id: session.metadata?.statement_id ?? null, before: null,
          after: { statement_number: session.metadata?.statement_number, payment_intent: intent, amount: (session.amount_total ?? 0) / 100, invoices: parts.map((p) => p.number), overpaid, mismatched },
        })
        if ((overpaid.length > 0 || mismatched.length > 0) && process.env.SANO_NOTIFY_EMAIL) {
          const lines = [
            overpaid.length ? `<p>Already paid another way (customer has overpaid these): <strong>${overpaid.join(', ')}</strong>.</p>` : '',
            mismatched.length ? `<p>Not marked paid because they changed after the customer started paying: <strong>${mismatched.join('; ')}</strong>. Check each invoice, then mark it paid or refund the difference.</p>` : '',
          ].join('')
          try {
            await new Resend(process.env.RESEND_API_KEY).emails.send({
              from: 'Sano <noreply@sano.nz>',
              to: process.env.SANO_NOTIFY_EMAIL,
              subject: `Statement ${session.metadata?.statement_number} paid by card: please check`,
              html: `<p>Statement <strong>${session.metadata?.statement_number}</strong> was paid by card (payment ${intent}).</p>${lines}<p>Refunds are made in the Stripe dashboard: Payments → find ${intent} → Refund (partial).</p>`,
            })
          } catch (e) {
            console.error('[stripe-webhook] statement payment alert failed', e)
          }
        }
      }
      console.log(`[stripe-webhook] Statement ${session.metadata?.statement_number} paid by card`)
      return NextResponse.json({ received: true })
    }

    // A paid QUOTE (accepted one-off cash-sale job, paid upfront). Recorded on
    // the quote; the invoice later made from it is marked paid on creation
    // (lib/card-payments applyQuoteCardPayment). If an invoice already exists
    // for the quote, apply it to that now.
    if (session.metadata?.kind === 'quote') {
      const quoteId = session.metadata?.quote_id
      if (!quoteId) {
        console.error('[stripe-webhook] No quote_id in metadata')
        return NextResponse.json({ received: true })
      }
      const supabase = getServerSupabase()
      const { error } = await supabase
        .from('quotes')
        .update({
          card_paid_at: new Date().toISOString(),
          card_amount_paid: (session.amount_total ?? 0) / 100,
          // The 2.5% card fee inside that total — carried onto the invoice as a line.
          card_fee_amount: Number(session.metadata?.card_fee ?? 0) || 0,
          stripe_payment_intent_id: (session.payment_intent as string) || null,
        })
        .eq('id', quoteId)
        .is('card_paid_at', null)
      if (error) {
        console.error('[stripe-webhook] Failed to record quote payment:', error.message)
        // Non-2xx so Stripe retries — the payment must not be lost.
        return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 })
      }
      const { data: invs } = await supabase.from('invoices').select('id').eq('quote_id', quoteId).is('deleted_at', null)
      for (const inv of invs ?? []) await applyQuoteCardPayment(supabase, inv.id as string)
      console.log(`[stripe-webhook] Quote ${session.metadata?.quote_number} paid by card`)
      return NextResponse.json({ received: true })
    }

    const invoiceId = session.metadata?.invoice_id
    if (!invoiceId) {
      console.error('[stripe-webhook] No invoice_id in metadata')
      return NextResponse.json({ received: true })
    }

    const supabase = getServerSupabase()
    // NZ calendar date — the UTC date is still yesterday every NZ morning.
    const today = nzToday()

    // Only flip an invoice that is NOT already paid.
    //
    // Stripe retries a webhook until it gets a 2xx, and can deliver the same
    // event more than once. Without the status guard a retry would overwrite
    // date_paid with the retry's date, and would re-stamp the job complete —
    // moving a payment's recorded date for no reason. `.neq` makes the update
    // idempotent: the second delivery matches no row and changes nothing.
    const { data: flipped, error } = await supabase
      .from('invoices')
      .update({
        status: 'paid',
        date_paid: today,
        stripe_payment_intent_id: session.payment_intent as string || null,
      })
      .eq('id', invoiceId)
      .neq('status', 'paid')
      .select('id')

    if (error) {
      // Non-2xx so Stripe retries — a payment must never be lost because a
      // write failed once.
      console.error('[stripe-webhook] Failed to update invoice:', error.message)
      return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 })
    }

    if ((flipped ?? []).length === 0) {
      // Already paid. Either Stripe redelivered this same event (fine), or the
      // customer has paid TWICE (two tabs / two sessions). Money must never
      // be kept silently — alert the team so it can be refunded.
      const { data: inv } = await supabase
        .from('invoices')
        .select('invoice_number, stripe_payment_intent_id')
        .eq('id', invoiceId)
        .maybeSingle()
      const thisIntent = (session.payment_intent as string) || null
      if (inv && thisIntent && inv.stripe_payment_intent_id !== thisIntent) {
        const amount = ((session.amount_total ?? 0) / 100).toFixed(2)
        await supabase.from('audit_log').insert({
          actor_id: null,
          actor_role: 'system',
          action: 'invoice.duplicate_card_payment',
          entity_table: 'invoices',
          entity_id: invoiceId,
          before: { stripe_payment_intent_id: inv.stripe_payment_intent_id },
          after: { duplicate_payment_intent: thisIntent, amount },
        })
        const notify = process.env.SANO_NOTIFY_EMAIL
        if (notify) {
          try {
            await new Resend(process.env.RESEND_API_KEY).emails.send({
              from: 'Sano <noreply@sano.nz>',
              to: notify,
              subject: `Duplicate card payment on ${inv.invoice_number}: refund needed`,
              html: `<p>Invoice <strong>${inv.invoice_number}</strong> was already paid, but Stripe has taken a second card payment of <strong>$${amount}</strong> (payment ${thisIntent}).</p><p>Please refund it in the Stripe dashboard: Payments → find ${thisIntent} → Refund.</p>`,
            })
          } catch (e) {
            console.error('[stripe-webhook] duplicate-payment alert failed', e)
          }
        }
      }
      return NextResponse.json({ received: true })
    }

    {
      // The 2.5% card fee becomes a line on the invoice (first delivery only —
      // a retry flips nothing, so it never adds the fee twice).
      if ((flipped ?? []).length > 0) {
        await addCardFeeLine(supabase, invoiceId, Number(session.metadata?.card_fee_item_price ?? 0))
      }
      console.log(`[stripe-webhook] Invoice ${session.metadata?.invoice_number} marked as paid`)
      // A paid invoice means the job is paid work — stamp it complete.
      await stampJobCompleteOnPaidInvoice(supabase, invoiceId)
    }
  }

  return NextResponse.json({ received: true })
}
