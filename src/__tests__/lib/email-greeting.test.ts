import { resolveGreeting, isPersonName, greetingFirstName, customerGreeting } from '@/lib/email-greeting'

describe('resolveGreeting — person names', () => {
  it('greets a real person by first name', () => {
    expect(resolveGreeting(['Jamie Marshall'], 'Barfoot & Thompson')).toBe('Hi Jamie,')
    expect(resolveGreeting(['Deepika Gautam'], 'Barfoot & Thompson')).toBe('Hi Deepika,')
    expect(resolveGreeting(['Monique Baker'], 'Barfoot & Thompson')).toBe('Hi Monique,')
    expect(resolveGreeting(['Amy Hutchings'], 'Ray White Lochores - Birkenhead')).toBe('Hi Amy,')
    expect(resolveGreeting(['Rebecca'], 'Barfoot & Thompson')).toBe('Hi Rebecca,')
  })
})

describe('resolveGreeting — company/branch names fall back', () => {
  it('never greets with a company / account / branch name', () => {
    expect(resolveGreeting(['Barfoot & Thompson'], 'Barfoot & Thompson')).toBe('Hi there,')
    expect(resolveGreeting(['Barfoot & Thompson - Ponsonby'], 'Barfoot & Thompson')).toBe('Hi there,')
    expect(resolveGreeting(['Barfoot - Ellerslie'], 'Barfoot & Thompson')).toBe('Hi there,')
    expect(resolveGreeting(['Wendell Property'], 'Wendell Property')).toBe('Hi there,')
    expect(resolveGreeting(['Ray White Lochores'], 'Ray White Lochores')).toBe('Hi there,')
    expect(resolveGreeting(['Property Scouts Auckland Bays'], null)).toBe('Hi there,')
  })

  it('falls back when the candidate just echoes the account name', () => {
    expect(resolveGreeting(['Acme Cleaning Co'], 'Acme Cleaning Co')).toBe('Hi there,')
  })
})

describe('resolveGreeting — blanks and ordering', () => {
  it('falls back for blank / null / empty candidates', () => {
    expect(resolveGreeting([], 'Anything')).toBe('Hi there,')
    expect(resolveGreeting([null, undefined, '   '], 'Anything')).toBe('Hi there,')
  })

  it('uses the first person-like candidate, skipping company-like ones', () => {
    // linked contact is company-like, snapshot contact is a real person
    expect(resolveGreeting(['Barfoot & Thompson', 'Jamie Marshall'], 'Barfoot & Thompson')).toBe('Hi Jamie,')
    // accounts contact used only after others fail
    expect(resolveGreeting([null, null, 'Tim Vaugh'], 'Pukekohe Golf Club')).toBe('Hi Tim,')
  })
})

describe('isPersonName / greetingFirstName', () => {
  it('classifies names sensibly', () => {
    expect(isPersonName('Jamie Marshall', 'Barfoot & Thompson')).toBe(true)
    expect(isPersonName('Barfoot & Thompson', 'Barfoot & Thompson')).toBe(false)
    expect(isPersonName('Wendell Property')).toBe(false)
    expect(isPersonName('', 'X')).toBe(false)
    expect(isPersonName(null)).toBe(false)
  })

  it('extracts the first name or null', () => {
    expect(greetingFirstName('Deepika Gautam')).toBe('Deepika')
    expect(greetingFirstName('Barfoot & Thompson - Ponsonby')).toBeNull()
  })
})

describe('greetingFirstName — initials, titles, lowercase', () => {
  it('skips an initial or a title rather than greet it', () => {
    expect(greetingFirstName('M Gunton')).toBeNull()
    expect(greetingFirstName('J. Smith')).toBeNull()
    expect(greetingFirstName('Mrs Lee')).toBeNull()
    expect(greetingFirstName('Dr. Patel')).toBeNull()
  })
  it('capitalises an all-lowercase first name, leaves typed capitals alone', () => {
    expect(greetingFirstName('bella masutti')).toBe('Bella')
    expect(greetingFirstName("Kirsty-ann Ofamo'oni")).toBe('Kirsty-ann')
    expect(greetingFirstName('JP Morgan')).toBe('JP')
  })
})

describe('customerGreeting', () => {
  const ind = (name: string) => ({ name, company_name: null, client_type: 'individual' })

  it('greets an individual client by their own name when no contact is on the invoice', () => {
    expect(customerGreeting([null, null, null], ind('Bella Masutti'))).toBe('Hi Bella,')
    expect(customerGreeting([], ind('Vanessa Bolton'))).toBe('Hi Vanessa,')
  })

  it('no longer rejects a contact just because it matches an individual client', () => {
    expect(customerGreeting(['Courtney Story'], ind('Courtney Story'))).toBe('Hi Courtney,')
  })

  it('prefers the invoice contact, then the primary contact, over the client name', () => {
    expect(customerGreeting(['Rod Rosesales', null, null, 'Diane Anderson'], ind('Maria Booysens'))).toBe('Hi Rod,')
    expect(customerGreeting([null, null, null, 'Jason'], ind('Chien Sen Lien'))).toBe('Hi Jason,')
  })

  it('skips an initial or a joint name and moves on', () => {
    expect(customerGreeting([null, 'Geraldene Scott'], ind('M Gunton'))).toBe('Hi Geraldene,')
    expect(customerGreeting([], ind('M Gunton'))).toBe('Hi there,')
    expect(customerGreeting([], ind('Riks & Hiro'))).toBe('Hi there,')
    expect(customerGreeting(['Lu'], ind('Chris & Luana Abraham'))).toBe('Hi Lu,')
  })

  it('greets a company account through its primary contact', () => {
    const co = (name: string, company_name: string) => ({ name, company_name, client_type: 'company' })
    expect(customerGreeting([null, null, null, 'Marijana Brajkovich'], co('Kumeu River Wines', 'Kumeu River Wines'))).toBe('Hi Marijana,')
    expect(customerGreeting([null, null, null, 'Jamie Marshall'], co('Barfoot & Thompson - Manukau', 'Barfoot & Thompson'))).toBe('Hi Jamie,')
    expect(customerGreeting([null, null, null, 'Tim Vaugh'], co('Pukekohe Golf Club', 'Pukekohe Golf Club'))).toBe('Hi Tim,')
  })

  it('greets the person when a company account is named after them', () => {
    expect(customerGreeting([], { name: 'Kate Long', company_name: 'Good Oil Films', client_type: 'company' })).toBe('Hi Kate,')
  })

  it('never greets the business', () => {
    expect(customerGreeting([], { name: 'Kumeu River Wines', company_name: 'Kumeu River Wines', client_type: 'company' })).toBe('Hi there,')
    expect(customerGreeting([], { name: 'Kauri Cafe', company_name: 'Kauri Cafe Ltd', client_type: 'company' })).toBe('Hi there,')
    expect(customerGreeting(['Barfoot - Ellerslie'], { name: 'Barfoot & Thompson - Ellerslie', company_name: 'Barfoot & Thompson', client_type: 'company' })).toBe('Hi there,')
    expect(customerGreeting(['Ideal Buildings'], { name: 'Ideal Buildings', company_name: null, client_type: 'company' })).toBe('Hi there,')
    expect(customerGreeting([], { name: 'Adeux 9 Investment Trust', company_name: 'Adeux 9 Investment Trust', client_type: 'individual' })).toBe('Hi there,')
  })

  it('says "Hi there," with nothing to go on', () => {
    expect(customerGreeting([], null)).toBe('Hi there,')
    expect(customerGreeting([null, '  '], { name: null })).toBe('Hi there,')
  })
})
