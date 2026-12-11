// Dashboard card for Money → Accounts to-do. Same task list as the page and
// the Mon + Thu email. Says "all sorted" only when every section loaded and
// the data was visible — a load failure shows as a failure, never as zero.

import Link from 'next/link'
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, ListChecks } from 'lucide-react'
import type { AccountsTaskList } from '@/lib/accounts-tasks/types'
import { isAllClear } from '@/lib/accounts-tasks/load'
import { describeTask } from '@/lib/accounts-tasks/describe'
import { ACCOUNTS_LIST_PATH, taskPath } from '@/lib/accounts-tasks/links'

const money = (n: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(n)

export function AccountsTodoCard({ list }: { list: AccountsTaskList | null }) {
  const top = list ? list.tasks.filter((t) => t.group === 'ready').slice(0, 3) : []

  return (
    <section className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <Link href={ACCOUNTS_LIST_PATH} className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 hover:bg-sage-50/60">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-sage-800">
          <ListChecks size={16} className="text-sage-500" /> Accounts to-do
        </h2>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-sage-600">Open <ArrowRight size={13} /></span>
      </Link>

      {!list || !list.dataVisible ? (
        <div className="px-5 py-4 text-sm text-red-800 bg-red-50">
          <p className="flex items-center gap-2 font-semibold"><AlertTriangle size={15} /> Couldn’t load the accounts list</p>
          <p className="text-xs text-red-700 mt-0.5">This is not an all-clear. Open Accounts to-do to retry — if it keeps happening, tell Mike.</p>
        </div>
      ) : isAllClear(list) ? (
        <p className="flex items-center gap-2 px-5 py-4 text-sm text-emerald-700">
          <CheckCircle2 size={16} /> All sorted — nothing to chase, send or check.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-3 divide-x divide-gray-100 border-b border-gray-100">
            <Figure label="Ready to do" value={String(list.summary.ready)} tone={list.summary.ready ? 'text-red-600' : 'text-sage-800'} />
            <Figure label="To check" value={String(list.summary.check)} tone={list.summary.check ? 'text-amber-600' : 'text-sage-800'} />
            <Figure label="Overdue" value={money(list.summary.overdueTotal)} tone={list.summary.overdueTotal ? 'text-red-600' : 'text-sage-800'} />
          </div>
          {list.problems.length > 0 && (
            <p className="flex items-center gap-2 px-5 py-2 text-xs text-red-700 bg-red-50 border-b border-red-100">
              <AlertTriangle size={13} /> Part of the list couldn’t load — it may be incomplete.
            </p>
          )}
          {top.length > 0 && (
            <ul className="divide-y divide-gray-100">
              {top.map((t) => {
                const d = describeTask(t)
                return (
                  <li key={t.key}>
                    <Link href={taskPath(t)} className="flex items-center justify-between gap-3 px-5 py-2.5 hover:bg-sage-50/60">
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-sage-800 truncate">{d.what}</span>
                        <span className="block text-xs text-sage-500 truncate">{d.title}</span>
                      </span>
                      {d.amount != null && <span className="text-sm tabular-nums text-sage-700 whitespace-nowrap">{money(d.amount)}</span>}
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
          {list.summary.waiting > 0 && (
            <Link href={`${ACCOUNTS_LIST_PATH}#waiting`} className="flex items-center gap-2 px-5 py-2.5 text-xs text-sage-600 border-t border-gray-100 hover:bg-sage-50/60">
              <Clock size={13} /> {list.summary.waiting} waiting to follow up — {list.summary.waiting === 1 ? 'comes' : 'come'} back by {list.summary.waiting === 1 ? 'itself' : 'themselves'}
            </Link>
          )}
        </>
      )}
    </section>
  )
}

function Figure({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="px-4 py-3">
      <p className={`text-lg font-bold tabular-nums ${tone}`}>{value}</p>
      <p className="text-[11px] font-medium text-sage-600">{label}</p>
    </div>
  )
}
