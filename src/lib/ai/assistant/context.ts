// Sano AI assistant — what page the user is on.
//
// The browser sends only its path. The server works out the record from
// the path itself, so a request cannot claim to be "on" a record by any
// other means, and every lookup still goes through the user's own access.

export type RecordType = 'job' | 'invoice' | 'quote' | 'client'

export interface PageContext {
  path: string
  record: { type: RecordType; id: string } | null
  /** Plain words for the model. */
  label: string
}

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
const RECORD_PATHS: [RegExp, RecordType][] = [
  [new RegExp(`^/portal/jobs/(${UUID})(?:/|$)`, 'i'), 'job'],
  [new RegExp(`^/portal/invoices/(${UUID})(?:/|$)`, 'i'), 'invoice'],
  [new RegExp(`^/portal/quotes/(${UUID})(?:/|$)`, 'i'), 'quote'],
  [new RegExp(`^/portal/clients/(${UUID})(?:/|$)`, 'i'), 'client'],
  [new RegExp(`^/portal/accounts/job/(${UUID})(?:/|$)`, 'i'), 'job'],
  [new RegExp(`^/portal/accounts/invoice/(${UUID})(?:/|$)`, 'i'), 'invoice'],
  [new RegExp(`^/portal/accounts/customer/(${UUID})(?:/|$)`, 'i'), 'client'],
]

const AREAS: [RegExp, string][] = [
  [/^\/portal\/accounts/, 'the Accounts to-do list'],
  [/^\/portal\/jobs\/calendar/, 'the job calendar'],
  [/^\/portal\/jobs/, 'the jobs list'],
  [/^\/portal\/invoices/, 'the invoices list'],
  [/^\/portal\/quotes/, 'the quotes list'],
  [/^\/portal\/clients/, 'the clients list'],
  [/^\/portal\/?$/, 'the dashboard'],
]

export function parsePageContext(rawPath: unknown): PageContext {
  const path = typeof rawPath === 'string' && rawPath.startsWith('/portal') && rawPath.length < 200
    ? rawPath.split('?')[0].split('#')[0]
    : '/portal'
  for (const [re, type] of RECORD_PATHS) {
    const m = path.match(re)
    if (m) return { path, record: { type, id: m[1].toLowerCase() }, label: `a ${type} record (id ${m[1].toLowerCase()})` }
  }
  const area = AREAS.find(([re]) => re.test(path))
  return { path, record: null, label: area ? area[1] : 'the portal' }
}
