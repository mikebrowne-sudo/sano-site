// NZ bank account normalisation + shared-payee resolution.
//
// The real case: A contractor company's account was stored two ways —
//   Contractor A  01-0123-0456789-00
//   Contractor B  01-0123-0456-789-00
// Identical account, different punctuation. Raw string comparison makes one
// payee look like it has two accounts.
//
// Rule that matters most: when grouped workers genuinely disagree, NEVER pick
// one. Silently choosing an account is how money reaches the wrong place.

import {
  normalizeBankAccount, sameBankAccount, isPlausibleBankAccount,
  formatBankAccount, resolvePayeeBankAccount,
} from '@/lib/bank-account'

const CONTRACTOR_A = '01-0123-0456789-00'
const CONTRACTOR_B = '01-0123-0456-789-00'   // same account, extra hyphen
const CONTRACTOR_C = '02-0500-0123456-000'    // 16 digits — 3-digit suffix, valid
const CONTRACTOR_D = '38-9000-012345603'      // no hyphens at all
const OTHER = '12-3000-0098765-00'

describe('normalisation', () => {
  it('strips all formatting to comparable digits', () => {
    expect(normalizeBankAccount(CONTRACTOR_A)).toBe('010123045678900')
    expect(normalizeBankAccount(CONTRACTOR_B)).toBe('010123045678900')
    expect(normalizeBankAccount('12 3000 0555111 00')).toBe('123000055511100')
  })

  it('handles null/empty without throwing', () => {
    expect(normalizeBankAccount(null)).toBe('')
    expect(normalizeBankAccount(undefined)).toBe('')
    expect(normalizeBankAccount('   ')).toBe('')
  })
})

describe('comparison', () => {
  it('formatting variants of the SAME account compare equal', () => {
    expect(sameBankAccount(CONTRACTOR_A, CONTRACTOR_B)).toBe(true)
    expect(sameBankAccount('12 3000 0555111 00', '12-3000-0555111-00')).toBe(true)
  })

  it('genuinely different accounts compare different', () => {
    expect(sameBankAccount(CONTRACTOR_A, OTHER)).toBe(false)
    expect(sameBankAccount(CONTRACTOR_C, CONTRACTOR_D)).toBe(false)
  })

  it('a blank account is never equal to anything — unknown must not pass', () => {
    expect(sameBankAccount(null, CONTRACTOR_A)).toBe(false)
    expect(sameBankAccount('', '')).toBe(false)
  })
})

describe('plausibility + display', () => {
  it('accepts both 15-digit and 16-digit NZ forms', () => {
    expect(isPlausibleBankAccount(CONTRACTOR_A)).toBe(true)   // 15
    expect(isPlausibleBankAccount(CONTRACTOR_C)).toBe(true)    // 16
  })

  it('rejects lengths it cannot safely interpret', () => {
    expect(isPlausibleBankAccount('123')).toBe(false)
    expect(isPlausibleBankAccount('0101230456789001234')).toBe(false)
  })

  it('formats consistently regardless of stored punctuation', () => {
    expect(formatBankAccount(CONTRACTOR_A)).toBe(formatBankAccount(CONTRACTOR_B))
    expect(formatBankAccount(CONTRACTOR_D)).toBe('38-9000-0123456-03')
  })

  it('returns the original untouched when it cannot be parsed — never invents digits', () => {
    expect(formatBankAccount('not-an-account')).toBe('not-an-account')
    expect(formatBankAccount('123')).toBe('123')
  })
})

describe('shared payee resolution', () => {
  const src = (name: string, acct: string | null, accountName = 'A contractor company') => ({
    contractorId: name, contractorName: name, accountName, accountNumber: acct,
  })

  it('matching normalised accounts proceed — the real VMK case', () => {
    const r = resolvePayeeBankAccount([src('Contractor A Kumar', CONTRACTOR_A), src('Contractor B Kumar', CONTRACTOR_B)])
    expect(r.status).toBe('ok')
    expect(r.normalized).toBe('010123045678900')
    expect(r.formatted).toBe('01-0123-0456789-00')
    expect(r.accountName).toBe('A contractor company')
  })

  it('CONFLICTING accounts are blocked and never silently resolved', () => {
    const r = resolvePayeeBankAccount([src('Contractor A Kumar', CONTRACTOR_A), src('Contractor B Kumar', OTHER)])
    expect(r.status).toBe('conflict')
    // The critical assertion: no account is chosen.
    expect(r.normalized).toBeNull()
    expect(r.formatted).toBeNull()
    expect(r.message).toMatch(/need review/i)
    expect(r.variants).toHaveLength(2)
  })

  it('a single contractor is unaffected', () => {
    const r = resolvePayeeBankAccount([src('Contractor D', CONTRACTOR_D, 'Contractor D')])
    expect(r.status).toBe('ok')
    expect(r.accountNameDiffersFromWorker).toBe(false)
  })

  it('a company account name does NOT block payment — only flags for display', () => {
    // Contractor C pays to "A Trading Company Ltd" — legitimate.
    const r = resolvePayeeBankAccount([
      { contractorId: '1', contractorName: 'Contractor C', accountName: 'A Trading Company Ltd', accountNumber: CONTRACTOR_C },
    ])
    expect(r.status).toBe('ok')
    expect(r.accountNameDiffersFromWorker).toBe(true)
    expect(r.accountName).toBe('A Trading Company Ltd')
  })

  it('reports missing rather than guessing', () => {
    const r = resolvePayeeBankAccount([src('Nobody', null)])
    expect(r.status).toBe('missing')
    expect(r.normalized).toBeNull()
  })

  it('flags an unreadable number instead of correcting it', () => {
    const r = resolvePayeeBankAccount([src('Odd', '12-345')])
    expect(r.status).toBe('unreadable')
    // The stored value is preserved, not rewritten.
    expect(r.normalized).toBe('12345')
  })

  it('ignores members with no account when others agree', () => {
    const r = resolvePayeeBankAccount([src('Contractor A Kumar', CONTRACTOR_A), src('Contractor B Kumar', null)])
    expect(r.status).toBe('ok')
    expect(r.normalized).toBe('010123045678900')
  })
})

describe('pay run integration (source-level)', () => {
  const { readFileSync } = jest.requireActual('fs') as typeof import('fs')
  const { join } = jest.requireActual('path') as typeof import('path')
  const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8')
  const view = read('src/app/portal/contractor-invoices/pay-run/_components/PayRunView.tsx')
  const planner = read('src/app/portal/contractor-invoices/remittances/_actions-by-contractor.ts')

  it('the planner resolves a bank account per payee group', () => {
    expect(planner).toMatch(/resolvePayeeBankAccount/)
    expect(planner).toMatch(/bank_account_name, bank_account_number/)
  })

  it('Pay Run review displays the resolved account', () => {
    expect(view).toMatch(/g\.bank\.formatted/)
    expect(view).toMatch(/Pay to/)
  })

  it('only a genuine CONFLICT blocks creation', () => {
    expect(view).toMatch(/g\.bank\?\.status === 'conflict'/)
    expect(view).toMatch(/disabled=\{isPending \|\| bankConflicts\.length > 0\}/)
  })

  it('remittances still store NO bank details — payment stays a human step', () => {
    const batch = read('src/app/portal/contractor-invoices/_actions-remittance-batch.ts')
    expect(batch).not.toMatch(/bank_account_number/)
  })
})
