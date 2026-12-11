import { checkMeaning, countNegations, gstStance, meaningWarning, namesDropped, negationLost, properNouns } from '@/lib/ai/meaning-check'

const issues = (a: string, b: string) => checkMeaning(a, b, 'improve').join(' | ')

describe('checkMeaning passes faithful rewrites', () => {
  it.each([
    ['3 bed 2 bath end of tenancy clean at 24 Smith Street Papatoetoe for Sarah, $550 incl GST, oven included, windows not included',
     'End of tenancy clean for Sarah at 24 Smith Street, Papatoetoe. 3 bedrooms and 2 bathrooms. Oven included. Windows are not included. $550 incl GST.'],
    ['Hi Aroha, we are running 30 minutes late this morning, sorry about that',
     'Hi Aroha, we are running about 30 minutes late this morning. Sorry about that.'],
    ['couldnt get into the garage, no key. everything else done',
     'Could not get into the garage as there was no key. Everything else is done.'],
  ])('%s', (a, b) => {
    expect(checkMeaning(a, b, 'improve')).toEqual([])
  })
})

describe('checkMeaning catches changed substance', () => {
  it('a lost "not"', () => {
    expect(issues('Oven clean is not included', 'Oven clean is included')).toMatch(/exclusion may have been lost/)
  })
  it('a lost exclusion list', () => {
    expect(issues('Full clean excluding carpets and windows', 'Full clean of the property')).toMatch(/exclusion may have been lost.*items went missing \(window, carpet\)/)
  })
  it('an invented service', () => {
    expect(issues('Clean kitchen and bathroom', 'Clean the kitchen and bathroom, including the oven')).toMatch(/items appeared that were not mentioned \(oven\)/)
  })
  it('a dropped customer name or street', () => {
    expect(issues('Booked for Sarah at 24 Smith Street', 'Booked at number 24')).toMatch(/names or places went missing \(Sarah, Smith, Street\)/)
  })
  it('a changed price', () => {
    expect(issues('Total $550', 'Total $500')).toMatch(/new figures appeared \(500\).*figures went missing \(550\)/)
  })
  it('a number spelled out', () => {
    expect(issues('Allow 4 hours', 'Allow four hours')).toMatch(/figures went missing \(4\)/)
  })
  it('GST flipped or dropped', () => {
    expect(issues('$550 plus GST', '$550 including GST')).toMatch(/GST wording changed/)
    expect(issues('$550 incl GST', '$550')).toMatch(/GST wording changed/)
  })
  it('a changed day', () => {
    expect(issues('See you Tuesday at 9am', 'See you Thursday at 9am')).toMatch(/day or time of day changed/)
  })
  it('an invented promise', () => {
    expect(issues('We will clean the house', 'We guarantee a spotless house')).toMatch(/new promise wording appeared \(guarantee, spotless\)/)
  })
})

describe('parts', () => {
  it('finds names but not sentence openers', () => {
    expect(properNouns('Please call Sarah Ngata. Meet at Ōtāhuhu station.').sort()).toEqual(['Ngata', 'Sarah', 'Ōtāhuhu'].sort())
  })
  it('matches names regardless of macrons and case', () => {
    expect(namesDropped('Job in Ōtāhuhu', 'The job is in otahuhu')).toEqual([])
  })
  it('counts contractions and one-word negatives', () => {
    expect(negationLost("We couldn't access the oven", 'The oven was inaccessible')).toBe(false)
    expect(negationLost("Don't use bleach", 'Use bleach')).toBe(true)
  })
  it('reads GST stance', () => {
    expect(gstStance('$100 + GST')).toBe('excl')
    expect(gstStance('$115 GST inclusive')).toBe('incl')
    expect(gstStance('$100')).toBeNull()
  })
  it('only checks figures and names on a translation', () => {
    expect(checkMeaning('No limpiar el horno, 3 horas, Sarah', 'Do not clean the oven, 3 hours, Sarah', 'translate_en')).toEqual([])
  })
  it('gives one line for the user', () => {
    expect(meaningWarning('Total $550', 'Total $500', 'improve')).toMatch(/^Check this before using it: /)
    expect(meaningWarning('Hello there', 'Hello there', 'improve')).toBeNull()
  })
})

describe('structured rewrites', () => {
  const original = '3 bed 2 bath end of tenancy clean at 24 Kowhai Street Papatoetoe for Sarah Ngata. oven and rangehood included. windows inside only, NOT outside. carpets not included. $550 incl GST'
  const structured = 'End of tenancy clean of the 3 bed, 2 bath home at 24 Kowhai Street, Papatoetoe, for Sarah Ngata.\n\nIncluded:\n• Oven\n• Rangehood\n• Windows, inside only\n\nNot included:\n• Outside of windows\n• Carpets\n\n$550 incl GST'

  it('accepts a scope of work with a "Not included" list', () => {
    expect(checkMeaning(original, structured, 'improve')).toEqual([])
  })
  it('counts each item under a negative heading', () => {
    expect(countNegations('Not included:\n• Carpets\n• Outside windows')).toBe(3)
    expect(countNegations('Do not:\n- Do not touch the desk\n- Use bleach')).toBe(3)
  })
  it('still catches an exclusion that was moved to included', () => {
    const moved = 'End of tenancy clean at 24 Kowhai Street, Papatoetoe, for Sarah Ngata, 3 bed 2 bath.\n\nIncluded:\n• Oven\n• Rangehood\n• Windows inside\n• Carpets\n\n$550 incl GST'
    expect(checkMeaning(original, moved, 'improve').join(' ')).toMatch(/exclusion may have been lost/)
  })
})
