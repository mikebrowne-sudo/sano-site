// Accounts to-do tasks — the one shared shape behind the Accounts to-do page,
// the Mon + Thu email, "Email it now" and the dashboard card.
//
// A task is keyed by the RECORD it's about, not by its type:
//   job:<jobId>          a past job (confirm it happened / invoice it / may already be billed)
//   invoice:<invoiceId>  a draft to send, or a paid invoice with no money found
//   customer:<clientId>  overdue invoices for one customer
// Each record is in at most one stage at a time, so it appears once; its type
// moves as work happens (job → draft invoice → gone). Tasks are rebuilt from
// live records every time — nothing is ticked off by hand.

import type { UnbilledJob } from '../unbilled-jobs'
import type { OverdueClientGroup } from '../overdue-chase'
import type { PaidNoMoney } from '../paid-without-money'

export type TaskKind =
  | 'send_draft'         // ready: invoice made, never sent
  | 'invoice_job'        // ready: job done, no invoice
  | 'chase_overdue'      // ready: customer past due
  | 'confirm_job'        // check: date passed, never marked done
  | 'maybe_billed'       // check: its invoice was archived — may be billed elsewhere
  | 'payment_not_found'  // check: marked paid, no bank/card payment found

/** ready = Carol can act now · check = find something out first · old = check items over OLD_TASK_DAYS. */
export type TaskGroup = 'ready' | 'check' | 'old'

export interface DraftInvoice {
  invoiceId: string
  invoiceNumber: string
  clientName: string
  address: string | null
  total: number
  /** The work date: the linked job's date, else the invoice's clean date, else when it was made. */
  workDate: string
  daysPast: number
  jobId: string | null
  jobNumber: string | null
  recurring: boolean
}

/** Why a parked task is back on the list: its date came, or things changed. */
export type FollowUpReturn = 'due' | 'new_invoice' | 'amount_up'

interface TaskBase {
  key: string; group: TaskGroup; ageDays: number
  /** Set when the task was parked with "Follow up later" and has come back. */
  followUp?: { on: string; note: string | null; returned: FollowUpReturn }
}

export type AccountsTask =
  | (TaskBase & { kind: 'send_draft'; draft: DraftInvoice })
  | (TaskBase & { kind: 'invoice_job' | 'confirm_job' | 'maybe_billed'; job: UnbilledJob })
  | (TaskBase & { kind: 'chase_overdue'; customer: OverdueClientGroup })
  | (TaskBase & { kind: 'payment_not_found'; payment: PaidNoMoney })

export type TaskSection = 'access' | 'drafts' | 'jobs' | 'overdue' | 'payments' | 'followups'

/** A part of the list that couldn't be loaded — shown, never silently dropped. */
export interface LoadProblem {
  section: TaskSection
  /** Plain English for Carol. */
  message: string
  /** Technical detail for Mike / logs. */
  detail?: string
}

export interface AccountsSummary {
  total: number
  ready: number
  check: number
  old: number
  /** Includes customers parked in Waiting — it's still money owed. */
  overdueTotal: number
  overdueCustomers: number
  /** Parked with "Follow up later" — always counted, never invisible. */
  waiting: number
}

/** What a follow-up covered when it was set, so a change brings it back early. */
export interface FollowUpCovers { invoiceIds: string[]; amount: number }

export interface FollowUp {
  id: string
  taskKey: string
  /** YYYY-MM-DD — back on the list that day. */
  followUpOn: string
  note: string | null
  covers: FollowUpCovers | null
  createdBy: string | null
  createdAt: string
  /**
   * Set when nobody parked it: the customer was chased in the last 7 days
   * (reminders go at least 7 days apart), so it waits by itself. No row in
   * the database — it can't be brought back early or re-dated, only replaced
   * by a real follow-up.
   */
  auto?: 'recent_chase'
}

/** A task parked with "Follow up later" until its date. */
export interface WaitingTask { task: AccountsTask; followUp: FollowUp }

export interface AccountsTaskList {
  today: string
  tasks: AccountsTask[]
  /** Parked with "Follow up later" — not in tasks until their date (or until something changes). */
  waiting: WaitingTask[]
  problems: LoadProblem[]
  /** False when the session can't see the accounts data at all (bad key, RLS) — never an all-clear. */
  dataVisible: boolean
  summary: AccountsSummary
}

/** Needs-checking items older than this go in "Old records to tidy up". */
export const OLD_TASK_DAYS = 90

/**
 * Which records the list is built from. 'live' = real work (is_test = false) —
 * what every page and email uses. 'test' = only is_test records (kept for the
 * loaders' tests; testing now happens in the separate test database).
 */
export type RecordScope = 'live' | 'test'
