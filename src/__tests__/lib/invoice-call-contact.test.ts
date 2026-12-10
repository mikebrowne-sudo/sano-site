import { pickCallContact, telHref, callContactLabel, loadCallContacts } from '@/lib/invoice-call-contact'
import type { SupabaseClient } from '@supabase/supabase-js'

describe('pickCallContact', () => {
  it("prefers the invoice's own contact", () => {
    expect(pickCallContact([
      { name: 'Alice', phone: '021 1', email: 'a@x.nz', source: 'invoice' },
      { name: 'Bob', phone: '021 2', email: 'b@x.nz', source: 'job' },
    ])).toEqual({ name: 'Alice', phone: '021 1', email: 'a@x.nz', source: 'invoice' })
  })

  it('falls back to the job contact when the invoice has none (the B&T case)', () => {
    expect(pickCallContact([
      { name: null, phone: null, email: null, source: 'invoice' },
      { name: 'Monique Baker', phone: '027 889 3560', email: 'm.baker@barfoot.co.nz', source: 'job' },
      { name: 'Monique Baker', phone: '027 889 3560', email: null, source: 'quote' },
    ])).toEqual({ name: 'Monique Baker', phone: '027 889 3560', email: 'm.baker@barfoot.co.nz', source: 'job' })
  })

  it('falls back to the quote when there is no job contact', () => {
    expect(pickCallContact([
      { name: '  ', phone: '', source: 'invoice' },
      null,
      { name: 'Huw Evans', phone: '0274319671', email: null, source: 'quote' },
    ])?.source).toBe('quote')
  })

  it('fills a missing phone from a later record for the SAME person', () => {
    expect(pickCallContact([
      { name: 'Monique Baker', phone: null, email: null, source: 'invoice' },
      { name: 'monique baker', phone: '027 889 3560', email: 'm.baker@barfoot.co.nz', source: 'job' },
    ])).toEqual({ name: 'Monique Baker', phone: '027 889 3560', email: 'm.baker@barfoot.co.nz', source: 'invoice' })
  })

  it("never mixes in a different person's number", () => {
    expect(pickCallContact([
      { name: 'Alice', phone: null, email: null, source: 'invoice' },
      { name: 'Bob', phone: '021 2', email: 'b@x.nz', source: 'job' },
    ])).toEqual({ name: 'Alice', phone: null, email: null, source: 'invoice' })
  })

  it('returns null when nobody has a name or phone', () => {
    expect(pickCallContact([{ email: 'only@x.nz', source: 'invoice' }, null, undefined])).toBeNull()
  })
})

describe('telHref / callContactLabel', () => {
  it('strips spaces and punctuation, keeps a leading +', () => {
    expect(telHref('027 889 3560')).toBe('tel:0278893560')
    expect(telHref('+64 (9) 376-3039')).toBe('tel:+6493763039')
    expect(telHref('n/a')).toBeNull()
    expect(telHref(null)).toBeNull()
  })

  it('joins name and phone for list cells', () => {
    expect(callContactLabel({ name: 'Leigh Berwick', phone: '0274319689', email: null, source: 'job' })).toBe('Leigh Berwick · 0274319689')
    expect(callContactLabel({ name: 'Hasandi', phone: null, email: 'h@x.nz', source: 'job' })).toBe('Hasandi')
    expect(callContactLabel(null)).toBeNull()
  })
})

describe('loadCallContacts', () => {
  function fakeSupabase(tables: Record<string, Array<Record<string, unknown>>>) {
    const calls: string[] = []
    const client = {
      from(table: string) {
        return {
          select() {
            return {
              in(col: string, ids: string[]) {
                calls.push(table)
                const rows = (tables[table] ?? []).filter((r) => ids.includes(r[col] as string))
                return Promise.resolve({ data: rows, error: null })
              },
            }
          },
        }
      },
    }
    return { client: client as unknown as SupabaseClient, calls }
  }

  it('resolves invoice → job contact → quote, per invoice', async () => {
    const { client, calls } = fakeSupabase({
      jobs: [{ id: 'j1', contact_id: 'c1' }, { id: 'j2', contact_id: null }],
      quotes: [{ id: 'q2', contact_id: 'c2', contact_name: null, contact_phone: null, contact_email: null }],
      contacts: [
        { id: 'c1', full_name: 'Monique Baker', phone: '027 889 3560', email: 'm.baker@barfoot.co.nz' },
        { id: 'c2', full_name: 'Deepika Gautam', phone: '09 276 4044', email: 'd.gautam@barfoot.co.nz' },
      ],
    })
    const map = await loadCallContacts(client, [
      { id: 'i1', job_id: 'j1', quote_id: null },
      { id: 'i2', job_id: 'j2', quote_id: 'q2' },
      { id: 'i3', job_id: null, quote_id: null, contact_name: 'Own Person', contact_phone: '021 9' },
      { id: 'i4', job_id: null, quote_id: null },
    ])
    expect(map.get('i1')).toMatchObject({ name: 'Monique Baker', source: 'job' })
    expect(map.get('i2')).toMatchObject({ name: 'Deepika Gautam', phone: '09 276 4044', source: 'quote' })
    expect(map.get('i3')).toMatchObject({ name: 'Own Person', source: 'invoice' })
    expect(map.has('i4')).toBe(false)
    // jobs + quotes + contacts — three queries whatever the page size
    expect(calls.sort()).toEqual(['contacts', 'jobs', 'quotes'])
  })

  it('makes no queries for an empty page', async () => {
    const { client, calls } = fakeSupabase({})
    expect((await loadCallContacts(client, [])).size).toBe(0)
    expect(calls).toEqual([])
  })
})
