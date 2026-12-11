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
    expect(greetingFirstName('M Hart')).toBeNull()
    expect(greetingFirstName('J. Smith')).toBeNull()
    expect(greetingFirstName('Mrs Lee')).toBeNull()
    expect(greetingFirstName('Dr. Patel')).toBeNull()
  })
  it('capitalises an all-lowercase first name, leaves typed capitals alone', () => {
    expect(greetingFirstName('ana lopez')).toBe('Ana')
    expect(greetingFirstName("Mary-ann Smith")).toBe('Mary-ann')
    expect(greetingFirstName('JP Morgan')).toBe('JP')
  })
})

describe('customerGreeting', () => {
  const ind = (name: string) => ({ name, company_name: null, client_type: 'individual' })

  it('greets an individual client by their own name when no contact is on the invoice', () => {
    expect(customerGreeting([null, null, null], ind('Ana Lopez'))).toBe('Hi Ana,')
    expect(customerGreeting([], ind('Ruth Kemp'))).toBe('Hi Ruth,')
  })

  it('no longer rejects a contact just because it matches an individual client', () => {
    expect(customerGreeting(['Dana Fox'], ind('Dana Fox'))).toBe('Hi Dana,')
  })

  it('prefers the invoice contact, then the primary contact, over the client name', () => {
    expect(customerGreeting(['Sam Hill', null, null, 'Joan Park'], ind('Mere Tane'))).toBe('Hi Sam,')
    expect(customerGreeting([null, null, null, 'Jay'], ind('Wei Jian Li'))).toBe('Hi Jay,')
  })

  it('skips an initial or a joint name and moves on', () => {
    expect(customerGreeting([null, 'Grace Moana'], ind('M Hart'))).toBe('Hi Grace,')
    expect(customerGreeting([], ind('M Hart'))).toBe('Hi there,')
    expect(customerGreeting([], ind('Ari & Kai'))).toBe('Hi there,')
    expect(customerGreeting(['Lu'], ind('Tom & Luana Reid'))).toBe('Hi Lu,')
  })

  it('greets a company account through its primary contact', () => {
    const co = (name: string, company_name: string) => ({ name, company_name, client_type: 'company' })
    expect(customerGreeting([null, null, null, 'Mira Novak'], co('Hillside Wines', 'Hillside Wines'))).toBe('Hi Mira,')
    expect(customerGreeting([null, null, null, 'Jo Bell'], co('Barfoot & Thompson - Manukau', 'Barfoot & Thompson'))).toBe('Hi Jo,')
    expect(customerGreeting([null, null, null, 'Rob Tait'], co('Hilltop Golf Club', 'Hilltop Golf Club'))).toBe('Hi Rob,')
  })

  it('greets the person when a company account is named after them', () => {
    expect(customerGreeting([], { name: 'Kim Lane', company_name: 'Bright Films', client_type: 'company' })).toBe('Hi Kim,')
  })

  it('never greets the business', () => {
    expect(customerGreeting([], { name: 'Hillside Wines', company_name: 'Hillside Wines', client_type: 'company' })).toBe('Hi there,')
    expect(customerGreeting([], { name: 'Kauri Cafe', company_name: 'Kauri Cafe Ltd', client_type: 'company' })).toBe('Hi there,')
    expect(customerGreeting(['Barfoot - Ellerslie'], { name: 'Barfoot & Thompson - Ellerslie', company_name: 'Barfoot & Thompson', client_type: 'company' })).toBe('Hi there,')
    expect(customerGreeting(['Ideal Builders'], { name: 'Ideal Builders', company_name: null, client_type: 'company' })).toBe('Hi there,')
    expect(customerGreeting([], { name: 'Kowhai 9 Investment Trust', company_name: 'Kowhai 9 Investment Trust', client_type: 'individual' })).toBe('Hi there,')
  })

  it('says "Hi there," with nothing to go on', () => {
    expect(customerGreeting([], null)).toBe('Hi there,')
    expect(customerGreeting([null, '  '], { name: null })).toBe('Hi there,')
  })
})
