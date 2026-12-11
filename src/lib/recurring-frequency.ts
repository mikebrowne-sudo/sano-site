// How often a recurring contract repeats.
//
// A contract generates one job per step of weekly, fortnightly or monthly;
// the database accepts nothing else. A quote can carry other values: the
// commercial "X times per week" choice, "one_off", or older free text. For
// several visits a week the contract still repeats weekly, and the actual
// days come from the quote's service days.

export const RECURRING_FREQUENCIES = ['weekly', 'fortnightly', 'monthly'] as const
export type RecurringFrequency = (typeof RECURRING_FREQUENCIES)[number]

export function recurringFrequencyFromQuote(quoteFrequency: string | null | undefined): RecurringFrequency {
  const f = (quoteFrequency ?? '').trim().toLowerCase()
  return (RECURRING_FREQUENCIES as readonly string[]).includes(f) ? (f as RecurringFrequency) : 'weekly'
}
