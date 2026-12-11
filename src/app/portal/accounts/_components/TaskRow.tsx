// One row on the Accounts to-do list: who/what, one detail line, amount, chevron.
// Big tap target; the detail lives on the task page (progressive disclosure).

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { AccountsTask, WaitingTask } from '@/lib/accounts-tasks/types'
import { returnedNote } from '@/lib/accounts-tasks/followups'
import { describeTask } from '@/lib/accounts-tasks/describe'
import { taskPath } from '@/lib/accounts-tasks/links'

const money = (n: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(n)
const fmtDay = (ymd: string) => new Date(`${ymd.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

export function TaskRow({ task, test = false }: { task: AccountsTask; test?: boolean }) {
  const d = describeTask(task)
  return (
    <Link
      href={taskPath(task, { test })}
      className="flex items-center gap-3 px-4 py-3 min-h-[56px] hover:bg-sage-50 active:bg-sage-100 transition-colors"
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-sage-800 truncate">{d.title}</p>
        <p className="text-xs text-sage-500 truncate">{d.line}</p>
        {task.followUp && <p className="text-xs font-medium text-amber-700 truncate">{returnedNote(task.followUp, fmtDay)}</p>}
      </div>
      <span className="text-sm font-semibold text-sage-800 tabular-nums whitespace-nowrap">
        {d.amount != null ? money(d.amount) : <span className="text-amber-700 font-medium">No price</span>}
      </span>
      <ChevronRight size={16} className="text-sage-400 shrink-0" />
    </Link>
  )
}

/** A task parked with "Follow up later": who, when it's back, the note. */
export function WaitingRow({ item, test = false }: { item: WaitingTask; test?: boolean }) {
  const d = describeTask(item.task)
  const f = item.followUp
  return (
    <Link
      href={taskPath(item.task, { test })}
      className="flex items-center gap-3 px-4 py-3 min-h-[56px] hover:bg-sage-50 active:bg-sage-100 transition-colors"
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-sage-800 truncate">{d.title}</p>
        <p className="text-xs text-sage-500 truncate">Back {fmtDay(f.followUpOn)}{f.note ? ` · “${f.note}”` : ''}</p>
      </div>
      {d.amount != null && <span className="text-sm font-semibold text-sage-800 tabular-nums whitespace-nowrap">{money(d.amount)}</span>}
      <ChevronRight size={16} className="text-sage-400 shrink-0" />
    </Link>
  )
}

export { money }
