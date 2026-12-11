// PURE: the reason pickers for "No charge" and "Archive job" on Accounts to-do.
// The chosen reason is stored in the audit row, so the history says WHY.

export interface Reason { key: string; label: string }

export const NO_CHARGE_REASONS: Reason[] = [
  { key: 'family', label: 'Family or friends' },
  { key: 'reclean', label: 'Re-clean or complaint' },
  { key: 'test', label: 'Test or demo' },
  { key: 'other', label: 'Other' },
]

export const ARCHIVE_REASONS: Reason[] = [
  { key: 'duplicate', label: 'Duplicate' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'never_happened', label: 'Didn’t happen' },
  { key: 'other', label: 'Other' },
]

/** "Re-clean or complaint — kitchen redo" — or an error Carol can act on. */
export function reasonText(list: Reason[], key: string, note: string): { text: string } | { error: string } {
  const r = list.find((x) => x.key === key)
  if (!r) return { error: 'Pick a reason first.' }
  const n = note.trim().slice(0, 300)
  if (r.key === 'other' && !n) return { error: 'Add a short note saying why.' }
  return { text: n ? `${r.label} — ${n}` : r.label }
}
