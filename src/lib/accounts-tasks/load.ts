// Load the Accounts to-do task list from live records.
//
// Two safeguards against a misleading "all sorted":
//   1. Each section loads independently. One that fails becomes a problem
//      ("Couldn't load overdue invoices") instead of silently vanishing.
//   2. A data-visibility check. If this session can't see ANY invoices, it's
//      a key / permissions problem (row-level security returns empty rows,
//      not an error — this happened on 2026-12-11 with a publishable key), so
//      the list is marked not visible and never presented as all clear.

import type { SupabaseClient } from '@supabase/supabase-js'
import { nzToday } from '../nz-date'
import { loadUnbilledJobs } from '../unbilled-jobs'
import { loadOverdueByClient } from '../overdue-chase'
import { loadPaidWithoutMoney } from '../paid-without-money'
import { loadDraftInvoices } from './drafts'
import { classifyAccountsTasks, summariseTasks } from './classify'
import { applyFollowUps, canFollowUp, loadOpenFollowUps, parkRecentlyChased } from './followups'
import type { AccountsTaskList, LoadProblem, RecordScope, TaskSection } from './types'

const SECTION_MESSAGE: Record<Exclude<TaskSection, 'access'>, string> = {
  drafts: 'Couldn’t load draft invoices',
  jobs: 'Couldn’t load past jobs',
  overdue: 'Couldn’t load overdue invoices',
  payments: 'Couldn’t check paid invoices against the bank',
  followups: 'Couldn’t load follow-up dates — anything parked for later is showing in the list for now',
}

export const ACCESS_PROBLEM_MESSAGE =
  'Can’t see the accounts data — this is a connection or permissions problem, not an all-clear. Tell Mike.'

/** True when this session can see at least one real invoice. */
export async function canSeeAccountsData(supabase: SupabaseClient): Promise<{ ok: boolean; detail?: string }> {
  const { count, error } = await supabase.from('invoices')
    .select('id', { count: 'exact', head: true }).eq('is_test', false)
  if (error) return { ok: false, detail: error.message }
  if (!count) return { ok: false, detail: 'no invoices visible to this session' }
  return { ok: true }
}

export async function loadAccountsTasks(
  supabase: SupabaseClient,
  today: string = nzToday(),
  /** 'live' everywhere in the app; 'test' = only is_test records. The visibility check always uses real data. */
  scope: RecordScope = 'live',
): Promise<AccountsTaskList> {
  const problems: LoadProblem[] = []
  const guard = async <T,>(section: Exclude<TaskSection, 'access'>, load: () => Promise<T>): Promise<T | null> => {
    try {
      return await load()
    } catch (e) {
      problems.push({ section, message: SECTION_MESSAGE[section], detail: (e as Error).message })
      return null
    }
  }

  const [visible, drafts, unbilled, overdue, paidNoMoney] = await Promise.all([
    canSeeAccountsData(supabase).catch((e: Error) => ({ ok: false, detail: e.message })),
    guard('drafts', () => loadDraftInvoices(supabase, today, scope)),
    guard('jobs', () => loadUnbilledJobs(supabase, today, scope)),
    guard('overdue', () => loadOverdueByClient(supabase, today, scope)),
    guard('payments', () => loadPaidWithoutMoney(supabase, scope)),
  ])

  if (!visible.ok) {
    problems.unshift({ section: 'access', message: ACCESS_PROBLEM_MESSAGE, detail: visible.detail })
    return { today, tasks: [], waiting: [], problems, dataVisible: false, summary: summariseTasks([]) }
  }

  const all = classifyAccountsTasks({ today, drafts, unbilled, overdue, paidNoMoney })

  // "Follow up later": park tasks until their date. If the dates can't load,
  // nothing is hidden — every task stays on the list, with a warning.
  const keys = all.filter((t) => canFollowUp(t.kind)).map((t) => t.key)
  const followUps = await guard('followups', () => loadOpenFollowUps(supabase, keys))
  const { tasks, waiting } = parkRecentlyChased(applyFollowUps(all, followUps ?? [], today), today)

  return { today, tasks, waiting, problems, dataVisible: true, summary: summariseTasks(tasks, waiting) }
}

/** Nothing to do AND we're sure of it: every section loaded, the data is visible, nothing parked. */
export function isAllClear(list: AccountsTaskList): boolean {
  return list.dataVisible && list.problems.length === 0 && list.tasks.length === 0 && list.waiting.length === 0
}

/** Nothing to act on today, but some tasks are parked until a follow-up date. */
export function isOnlyWaiting(list: AccountsTaskList): boolean {
  return list.dataVisible && list.problems.length === 0 && list.tasks.length === 0 && list.waiting.length > 0
}
