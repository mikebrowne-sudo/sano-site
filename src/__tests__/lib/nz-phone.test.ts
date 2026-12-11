/**
 * NZ phone → E.164 for Twilio.
 *
 * Twilio rejects a local number with error 21211. Every phone in this database
 * is stored as a person types it, and the sender passed that string straight
 * through — so SMS could never have worked. 1,737 logged attempts, zero sent.
 *
 * The rule: drop the leading 0, prefix +64.
 *
 * The cases below are REAL formats taken from the live contractors and clients
 * tables (106 mobiles, 13 landlines, 1 junk row).
 */

import {
  toE164NZ,
  isSmsCapableNZ,
  isNZMobile,
  formatNZPhoneDisplay,
  NZ_COUNTRY_CODE,
} from '@/lib/nz-phone'

describe('toE164NZ — contractor number formats (fictional numbers)', () => {
  it.each([
    ['0225550000',    '+64225550000'],   // person 1
    ['022 555 0111',  '+64225550111'],   // person 3
    ['021 5550 2222', '+642155502222'],  // person 4
    ['021 555 0333',  '+64215550333'],   // person 5
    ['0215550444',    '+64215550444'],   // person 2
    ['021 555 05555', '+642155505555'],  // person 6
    ['021 5550666',   '+64215550666'],   // person 7
    ['0215550777',    '+64215550777'],   // person 8
    ['022 555 0888',  '+64225550888'],   // person 9
    ['02255509999',   '+642255509999'],  // person 10
  ])('%s → %s', (input, expected) => {
    expect(toE164NZ(input)).toBe(expected)
  })
})

describe('toE164NZ — client number formats (fictional numbers)', () => {
  it.each([
    ['02055511110',   '+642055511110'],
    ['021 555 12221', '+642155512221'],
    ['021 5551333',   '+64215551333'],
    ['021 555 144',   '+6421555144'],
    ['02155515554',   '+642155515554'],
  ])('%s → %s', (input, expected) => {
    expect(toE164NZ(input)).toBe(expected)
  })
})

describe('toE164NZ — landlines normalise the same way', () => {
  it.each([
    ['09 123 4567', '+6491234567'],
    ['094441234',   '+6494441234'],
    ['03 555 1234', '+6435551234'],
  ])('%s → %s', (input, expected) => {
    expect(toE164NZ(input)).toBe(expected)
  })
})

describe('toE164NZ — formatting is stripped', () => {
  it.each([
    ['021-234-5678',   '+64212345678'],
    ['(021) 234 5678', '+64212345678'],
    ['021.234.5678',   '+64212345678'],
    ['  0212345678  ', '+64212345678'],
  ])('%s → %s', (input, expected) => {
    expect(toE164NZ(input)).toBe(expected)
  })
})

describe('toE164NZ — country-code forms', () => {
  it('leaves an existing +64 alone', () => {
    expect(toE164NZ('+64225550000')).toBe('+64225550000')
  })

  it('accepts +64 with spaces', () => {
    expect(toE164NZ('+64 22 555 0000')).toBe('+64225550000')
  })

  it('handles 0064 and bare 64', () => {
    expect(toE164NZ('0064225550000')).toBe('+64225550000')
    expect(toE164NZ('64225550000')).toBe('+64225550000')
  })

  it('accepts a number pasted without its leading 0', () => {
    expect(toE164NZ('225550000')).toBe('+64225550000')
  })
})

// Returning null rather than a guess matters: Twilio charges for a rejected
// send, and the failure is invisible to the operator.
describe('toE164NZ — refuses to guess', () => {
  it.each([null, undefined, '', '   ', 'no phone'])('rejects %s', (v) => {
    expect(toE164NZ(v)).toBeNull()
  })

  // A real junk row in the live clients table.
  it('rejects the "02" junk row rather than inventing digits', () => {
    expect(toE164NZ('02')).toBeNull()
  })

  it.each(['0', '021', '02123'])('rejects the too-short %s', (v) => {
    expect(toE164NZ(v)).toBeNull()
  })

  it('rejects an implausibly long number', () => {
    expect(toE164NZ('021234567890123')).toBeNull()
  })

  // Rewriting an Australian number as NZ would text a stranger.
  it.each(['+61412345678', '+1 555 123 4567', '+442071234567'])(
    'never rewrites the non-NZ %s as NZ', (v) => {
      expect(toE164NZ(v)).toBeNull()
    },
  )

  it('rejects a double-zero that suggests a bad strip', () => {
    expect(toE164NZ('0021234567')).toBeNull()
  })
})

describe('isSmsCapableNZ', () => {
  it('accepts a normalisable number', () => {
    expect(isSmsCapableNZ('0225550000')).toBe(true)
  })
  it.each([null, '', '02', '+61412345678'])('rejects %s', (v) => {
    expect(isSmsCapableNZ(v)).toBe(false)
  })
})

describe('isNZMobile — landlines cannot receive SMS', () => {
  it.each(['0225550000', '021 555 0333', '027 123 4567'])('%s is mobile', (v) => {
    expect(isNZMobile(v)).toBe(true)
  })

  it.each(['09 123 4567', '03 555 1234'])('%s is not mobile', (v) => {
    expect(isNZMobile(v)).toBe(false)
  })

  it('rejects junk', () => {
    expect(isNZMobile('02')).toBe(false)
  })
})

describe('formatNZPhoneDisplay', () => {
  it('groups a mobile for reading', () => {
    expect(formatNZPhoneDisplay('+64225550000')).toBe('022 555 0000')
  })

  it('passes junk through unchanged rather than mangling it', () => {
    expect(formatNZPhoneDisplay('02')).toBe('02')
    expect(formatNZPhoneDisplay(null)).toBe('')
  })
})

describe('the country code is +64', () => {
  it('is exported for callers', () => {
    expect(NZ_COUNTRY_CODE).toBe('+64')
  })
})
