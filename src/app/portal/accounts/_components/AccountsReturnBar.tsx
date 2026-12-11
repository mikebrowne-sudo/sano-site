// Shown at the top of a job / invoice / statement page opened from an Accounts
// to-do task (?from=accounts). "Back" goes to that record's task page, which
// shows what's still left on it — or "already sorted" and the next task.

import Link from 'next/link'
import { ArrowLeft, ListChecks } from 'lucide-react'
import { ACCOUNTS_LIST_PATH, type RecordType } from '@/lib/accounts-tasks/links'

export function AccountsReturnBar({ from, type, id }: { from?: string | string[]; type: RecordType; id: string }) {
  if (from !== 'accounts') return null
  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-sage-200 bg-sage-50 px-4 py-2.5">
      <Link
        href={`${ACCOUNTS_LIST_PATH}/${type}/${encodeURIComponent(id)}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-800 hover:text-sage-900"
      >
        <ArrowLeft size={15} /> Done here? Back to the task
      </Link>
      <Link href={ACCOUNTS_LIST_PATH} className="inline-flex items-center gap-1 text-xs text-sage-600 hover:text-sage-800">
        <ListChecks size={14} /> Accounts to-do
      </Link>
    </div>
  )
}
