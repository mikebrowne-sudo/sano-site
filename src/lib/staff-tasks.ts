// Staff "action centre" task model — PURE + testable.
//
// Turns live counts of outstanding work into an ordered checklist. Each task
// is a real thing to action (approve pay, send a remittance, chase an
// invoice…). A task is DONE when its count hits zero — the UI ticks it and
// strikes it through. Every task deep-links to the exact page to do it, and
// carries a plain-English helper that a staff member can show/hide per task.

// Ops-focused staff worklist. Remittance send/pay tasks are deliberately NOT
// here — Michael handles those separately; this checklist is Carol's
// operations view (pay approval, scheduling).
//
// Money work (send drafts, bill finished jobs, chase overdue, check payments)
// lives in Money → Accounts to-do (lib/accounts-tasks) — one list, shown on
// the dashboard as its own card. Don't add money counts back here: two lists
// drifted apart before and one of them said "all done" when it wasn't.
export interface StaffTaskCounts {
  payApprovals: number
  unassignedJobs: number
}

export interface StaffTask {
  key: string
  title: string
  /** How many items need actioning (0 = done). */
  count: number
  done: boolean
  /** Deep link to the page where the task is completed. */
  href: string
  /** Plain-English "how to do this" shown behind the per-task helper toggle. */
  helper: string
}

interface TaskDef {
  key: keyof StaffTaskCounts
  title: string
  href: string
  helper: string
}

// Order = ops priority: get pay approved, then get jobs staffed.
const TASK_DEFS: TaskDef[] = [
  {
    key: 'payApprovals',
    title: 'Approve contractor pay',
    href: '/portal/contractor-invoices/pending-approvals',
    helper:
      'Open Pending pay approvals. For each completed job, check the hours — or switch to “Set amount” for non-hourly work like rubbish removal or carpet cleaning — then tap Approve.',
  },
  {
    key: 'unassignedJobs',
    title: 'Schedule unassigned jobs',
    href: '/portal/jobs?tab=needs_scheduling',
    helper:
      'These jobs don’t have a cleaner yet. Open each one and assign a contractor and a date so it shows up in their app.',
  },
]

export function buildStaffTasks(counts: StaffTaskCounts): StaffTask[] {
  return TASK_DEFS.map((d) => {
    const count = counts[d.key] ?? 0
    return { key: d.key, title: d.title, href: d.href, helper: d.helper, count, done: count === 0 }
  })
}

/** True when everything is actioned — used for the "all clear" state. */
export function allTasksDone(tasks: StaffTask[]): boolean {
  return tasks.every((t) => t.done)
}
