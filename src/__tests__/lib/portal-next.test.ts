import { loginUrlFor, safePortalNext } from '@/lib/portal-next'

describe('safePortalNext', () => {
  it('accepts portal pages, including task links with encoded ids', () => {
    expect(safePortalNext('/portal/accounts/customer/0b7c1d2e-3f40-4a5b-8c6d-7e8f9a0b1c2d')).toBe('/portal/accounts/customer/0b7c1d2e-3f40-4a5b-8c6d-7e8f9a0b1c2d')
    expect(safePortalNext('/portal/accounts/customer/Jo%20Smith')).toBe('/portal/accounts/customer/Jo%20Smith')
    expect(safePortalNext('/portal/invoices/abc?from=accounts')).toBe('/portal/invoices/abc?from=accounts')
  })

  it('refuses anything that could leave the portal', () => {
    for (const bad of [null, undefined, '', '/', '/portal', 'https://evil.example/portal/x', '//evil.example/portal/',
      '/\\evil.example', '/portal/\\evil', '/portalx/evil', '/share/invoice/x', '/portal/login', '/portal/login?next=/portal/x',
      '/portal/x\nSet-Cookie: a=b']) {
      expect(safePortalNext(bad)).toBeNull()
    }
  })
})

describe('loginUrlFor', () => {
  it('carries the page to come back to', () => {
    expect(loginUrlFor('/portal/accounts/job/j1')).toBe('/portal/login?next=%2Fportal%2Faccounts%2Fjob%2Fj1')
  })
  it('plain sign-in when there is nothing safe to return to', () => {
    expect(loginUrlFor('/portal')).toBe('/portal/login')
    expect(loginUrlFor('//evil.example')).toBe('/portal/login')
  })
})
