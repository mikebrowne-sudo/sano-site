import { statementGreeting } from '@/app/portal/clients/[id]/statement/_load'

describe('statementGreeting', () => {
  it('greets the primary contact', () => {
    expect(statementGreeting('James Tane', 'James Tane', 'Tui Dental')).toBe('Hi James,')
  })

  it('falls back to the client name when it is a person (company accounts too)', () => {
    expect(statementGreeting(null, 'Kevin Maio', 'Barfoot & Thompson - Royal Heights')).toBe('Hi Kevin,')
    expect(statementGreeting(null, 'Jane Smith', null)).toBe('Hi Jane,')
  })

  it('never greets the business, including a short form of its name', () => {
    expect(statementGreeting(null, 'Kauri Cafe', 'Kauri Cafe Ltd')).toBe('Hi there,')
    expect(statementGreeting('Wendell Property', 'Wendell Property', 'Wendell Property')).toBe('Hi there,')
    expect(statementGreeting('Barfoot & Thompson', 'Barfoot & Thompson - Henderson', 'Barfoot & Thompson')).toBe('Hi there,')
  })

  it('skips a business-named contact but still uses a person-named client', () => {
    expect(statementGreeting('Kauri Cafe Ltd', 'Aroha Pene', 'Kauri Cafe Ltd')).toBe('Hi Aroha,')
  })

  it('only matches whole words of the business name', () => {
    expect(statementGreeting('Alan Wong', null, 'Al')).toBe('Hi Alan,')
  })

  it('says "Hi there," when there is no name at all', () => {
    expect(statementGreeting(null, null, null)).toBe('Hi there,')
  })
})
