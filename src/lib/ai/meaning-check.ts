// Sano AI — did the rewrite change what the text says?
//
// The model is told to keep the meaning. This file is the application
// checking that it did, with plain rules that do not depend on the model:
// figures, names, "not"/exclusions, GST wording, cleaning items, days and
// promise words. Anything that moved produces a short warning the user sees
// next to "Restore original". The checks err towards warning too often:
// a false warning costs a glance, a missed one could cost a customer.

import { checkFigures, type ImproveAction } from './improve'

const lower = (s: string) => s.toLowerCase()

function countMatches(text: string, re: RegExp): number {
  return (text.match(re) ?? []).length
}

// "not", "no", contractions, exclusions and the common one-word forms a
// rewrite uses instead ("could not access" -> "inaccessible").
const NEGATION = /\b(?:not|no|never|none|nothing|nobody|nor|neither|without|except|excluding|excludes?|excluded|exclusions?|unable|cannot|inaccessible|unavailable|incomplete|unfinished|undone|missed|skip|skipped|declined|refused|[a-z]+n['’]t|cant|dont|didnt|wont|couldnt|wasnt|isnt)\b/gi

// A heading that makes every line under it an exclusion or a prohibition.
const NEGATIVE_HEADING = /^(?:not included|not done|not needed|not required|exclusions?|excluded|excludes|do not|don['’]t|does not include)\s*:?\s*$/i

/**
 * Negations in a text, counting each line listed under a heading such as
 * "Not included:" or "Do not:" as one, since the heading negates them all.
 */
export function countNegations(text: string): number {
  let count = countMatches(text, NEGATION)
  let under = false
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (NEGATIVE_HEADING.test(line)) { under = true; continue }
    if (!line) { under = false; continue }
    if (under && /^[•\-*]\s+/.test(line)) {
      // The heading itself was counted once above; each item is one more,
      // unless the item carries its own negation (already counted).
      if (countMatches(line, NEGATION) === 0) count += 1
    } else {
      under = false
    }
  }
  return count
}

/** True when the rewrite has fewer negations/exclusions than the original. */
export function negationLost(original: string, result: string): boolean {
  return countNegations(result) < countNegations(original)
}

/**
 * Capitalised words that are not simply the first word of a sentence:
 * people, streets, suburbs, companies.
 */
export function properNouns(text: string): string[] {
  const found = new Set<string>()
  const sentences = text.split(/(?<=[.!?:])\s+|\n+/)
  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/)
    words.forEach((raw, i) => {
      const word = raw.replace(/^[^A-Za-zĀĒĪŌŪāēīōū]+|[^A-Za-zĀĒĪŌŪāēīōū]+$/g, '').replace(/['’]s$/i, '')
      if (word.length < 2) return
      if (!/^[A-ZĀĒĪŌŪ]/.test(word)) return
      // First word of a sentence only counts if it follows a greeting-style
      // lead-in elsewhere; otherwise it is just a capital letter.
      if (i === 0) return
      found.add(word)
    })
  }
  return Array.from(found)
}

const fold = (s: string) => lower(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export function namesDropped(original: string, result: string): string[] {
  const hay = fold(result)
  return properNouns(original).filter((n) => !hay.includes(fold(n)))
}

type Gst = 'incl' | 'excl' | null
export function gstStance(text: string): Gst {
  const t = lower(text)
  const incl = /\b(?:incl\w*|inc\.?|including|inclusive of)\s+(?:of\s+)?gst\b|\bgst[\s-]*(?:incl\w*|inclusive)\b/.test(t)
  const excl = /(?:\b(?:excl\w*|ex\.?|excluding|exclusive of|plus)\s+(?:of\s+)?|\+\s*)gst\b|\bgst[\s-]*(?:excl\w*|exclusive)\b/.test(t)
  if (incl && !excl) return 'incl'
  if (excl && !incl) return 'excl'
  return null
}

// Things a cleaning quote or job includes or leaves out. Matched as stems.
const ITEMS = [
  'oven', 'rangehood', 'fridge', 'freezer', 'microwave', 'dishwasher', 'window', 'carpet', 'curtain', 'blind',
  'wall', 'ceiling', 'skirting', 'balcon', 'deck', 'garage', 'carport', 'laundry', 'bath', 'toilet',
  'shower', 'kitchen', 'lounge', 'hallway', 'stair', 'cupboard', 'wardrobe', 'pantry', 'light fitting',
  'heat pump', 'extractor', 'spider', 'mould', 'rubbish', 'lawn', 'garden', 'gutter', 'water blast', 'steam clean',
  'linen', 'bed', 'floor', 'tile', 'grout', 'door', 'sleepout', 'driveway', 'pet', 'dog', 'cat',
]
const itemsIn = (text: string) => {
  const t = lower(text)
  return ITEMS.filter((stem) => new RegExp(`\\b${stem}`).test(t))
}

const DAYS = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
  'january', 'february', 'march', 'april', 'june', 'july', 'august', 'september', 'october', 'november', 'december',
  'today', 'tomorrow', 'tonight', 'yesterday', 'morning', 'afternoon', 'evening', 'weekly', 'fortnightly', 'monthly',
]
const daysIn = (text: string) => {
  const t = lower(text)
  return DAYS.filter((d) => new RegExp(`\\b${d}s?\\b`).test(t))
}

// Words that turn a description into a promise.
const PROMISES = [
  'guarantee', 'guaranteed', 'warranty', 'refund', 'free', 'complimentary', 'no charge', 'at no cost',
  'discount', 'promise', 'always', '100%', 'spotless', 'bond back', 'same day', 'same-day',
]
const promisesIn = (text: string) => {
  const t = lower(text)
  return PROMISES.filter((p) => t.includes(p))
}

const list = (xs: string[]) => xs.slice(0, 4).join(', ')
const diff = (a: string[], b: string[]) => a.filter((x) => !b.includes(x))

/**
 * Every way the rewrite appears to differ in substance from the original.
 * Empty when nothing was detected.
 */
export function checkMeaning(original: string, result: string, action: ImproveAction): string[] {
  const out: string[] = []

  const figures = checkFigures(original, result)
  if (figures.added.length) out.push(`new figures appeared (${list(figures.added)})`)
  if (figures.dropped.length) out.push(`figures went missing (${list(figures.dropped)})`)

  const names = namesDropped(original, result)
  if (names.length) out.push(`names or places went missing (${list(names)})`)

  // A translation starts from another language, so the word-level checks
  // below have nothing reliable to compare against.
  if (action === 'translate_en') return out

  if (negationLost(original, result)) out.push('a "not", "no" or exclusion may have been lost')

  const gstBefore = gstStance(original)
  const gstAfter = gstStance(result)
  if (gstBefore !== gstAfter && (gstBefore || gstAfter)) out.push('the GST wording changed')

  const itemsBefore = itemsIn(original)
  const itemsAfter = itemsIn(result)
  const itemsAdded = diff(itemsAfter, itemsBefore)
  const itemsDropped = diff(itemsBefore, itemsAfter)
  if (itemsAdded.length) out.push(`items appeared that were not mentioned (${list(itemsAdded)})`)
  if (itemsDropped.length) out.push(`items went missing (${list(itemsDropped)})`)

  const daysBefore = daysIn(original)
  const daysAfter = daysIn(result)
  if (diff(daysAfter, daysBefore).length || diff(daysBefore, daysAfter).length) out.push('a day or time of day changed')

  const promises = diff(promisesIn(result), promisesIn(original))
  if (promises.length) out.push(`new promise wording appeared (${list(promises)})`)

  return out
}

/** One short line for the user, or null when nothing was detected. */
export function meaningWarning(original: string, result: string, action: ImproveAction): string | null {
  const issues = checkMeaning(original, result, action)
  if (!issues.length) return null
  return `Check this before using it: ${issues.join('; ')}.`
}
