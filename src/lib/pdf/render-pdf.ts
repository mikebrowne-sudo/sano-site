// Shared Puppeteer plumbing. Extracted from
// /api/proposals/[id]/pdf so all PDF routes (staff & share, quote &
// invoice) and the send-email server actions go through the same
// boot → navigate → capture → close path.
//
// Design notes:
//   • Caller passes an absolute URL. The renderer does not synthesise
//     origin from request headers — keeps it usable from server
//     actions where there is no incoming request.
//   • Caller passes cookies for staff routes (forwarded so the
//     destination print page sees the staff Supabase session). Public
//     share routes pass no cookies.
//   • emulateMediaType('print') is set unconditionally so any future
//     `@media print { display: none }` rules survive the snapshot.

import puppeteer from 'puppeteer-core'
import chromium from '@sparticuz/chromium'

export interface PuppeteerCookie {
  name: string
  value: string
  url: string
}

export function parseCookieHeader(header: string, originUrl: string): PuppeteerCookie[] {
  if (!header) return []
  const out: PuppeteerCookie[] = []
  for (const raw of header.split(';')) {
    const pair = raw.trim()
    if (!pair) continue
    const eq = pair.indexOf('=')
    if (eq < 0) continue
    const name = pair.slice(0, eq).trim()
    const value = pair.slice(eq + 1).trim()
    if (!name) continue
    out.push({ name, value, url: originUrl })
  }
  return out
}

async function resolveBrowser() {
  // Respect PUPPETEER_EXECUTABLE_PATH whenever set — works on Windows /
  // macOS / Linux dev. Production (Netlify Functions / Lambda) does not
  // set this env var, so the fall-through always picks @sparticuz/chromium
  // there.
  const localPath = process.env.PUPPETEER_EXECUTABLE_PATH
  if (localPath) {
    return puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      executablePath: localPath,
    })
  }

  return puppeteer.launch({
    args: chromium.args,
    executablePath: await chromium.executablePath(),
    headless: true,
  })
}

export interface RenderPdfOptions {
  cookies?: PuppeteerCookie[]
  navigationTimeoutMs?: number
  /**
   * Quote / invoice documents only. When true, after the page loads the
   * renderer grows the document's `.doc-endspacer` element so the closing
   * block (`.doc-closing` — subtotal, GST, total, terms, footer) is pushed to
   * the bottom of the final page, without adding a page. See
   * `anchorClosingBlock` below for the algorithm. Off by default, so every
   * other PDF route is unaffected.
   */
  anchorClosingBlock?: boolean
  /** Filled in with where the time went, when given (for a Server-Timing header). */
  timings?: RenderPdfTimings
}

export interface RenderPdfTimings {
  launchMs: number
  gotoMs: number
  captures: number
  captureMs: number
}

// A4 page count from raw PDF bytes — the pages tree `/Count`, falling back to
// counting page objects. Used to compare renders while anchoring.
function pdfPageCount(buf: Buffer): number {
  const s = buf.toString('latin1')
  const m = s.match(/\/Count\s+(\d+)/)
  if (m) return parseInt(m[1], 10)
  return (s.match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length
}

/**
 * Anchor the `.doc-closing` block to the bottom of the document's final page.
 *
 * We cannot compute the target spacer height from the page's own JS: a
 * `break-inside: avoid` closing block that moves to the next page leaves a gap
 * that does NOT change the DOM's continuous height, so `getBoundingClientRect`
 * / `scrollHeight` misreport the real page count. The only reliable pagination
 * signal is the actual rendered PDF. So we render, count real pages, adjust the
 * spacer, and re-render — a binary search for the largest spacer that keeps the
 * page count at its natural (spacer-free) value. At that maximum the closing
 * block sits flush at the bottom of its final page.
 *
 * Controls (per the fix spec):
 *   • Iteration cap: MAX_ITERS renders (cannot loop indefinitely).
 *   • Adjustment: binary search over [0, one page height] — controlled,
 *     converging increments.
 *   • Guard after every step: the REAL rendered page count.
 *   • Stop: when the search window closes or the cap is hit; we keep the best
 *     render seen (largest spacer that didn't add a page).
 *   • Fallback: if no better-than-zero render is found, return the spacer-free
 *     render (closing block immediately after content — never a blank page,
 *     never clipped).
 *
 * Fast path (when `continuousHeight` is given): `pages × A4 height − the
 * page's continuous height` is where the spacer should land. The spacer is an
 * empty block that can split across a page break, so it fills the gap a pushed
 * closing block leaves — the estimate is exact for one-page documents and
 * multi-page ones alike, give or take sub-pixel rounding. It is only too high
 * when a block ABOVE the spacer was pushed to a new page. So: try the estimate,
 * step a pixel either way to land flush, and keep the best render that holds
 * the page count — 3 captures instead of ~12. If even the pixel below spills,
 * fall back to the binary search below it.
 */
export async function anchorClosingBlock(
  page: Awaited<ReturnType<Awaited<ReturnType<typeof puppeteer.launch>>['newPage']>>,
  basePdf: (spacerPx: number) => Promise<Buffer>,
  continuousHeight?: () => Promise<number | null>,
): Promise<Buffer> {
  const MAX_ITERS = 12
  const ONE_PAGE_PX = 1123 // A4 @ 96dpi; only the search upper bound, not a layout constant
  const A4_PX = 297 * 96 / 25.4 // 1122.52 — for the fast-path estimate

  // Baseline render with no spacer — defines the natural page count and is the
  // safe fallback.
  const naturalPdf = await basePdf(0)
  const naturalPages = pdfPageCount(naturalPdf)
  const fits = (pdf: Buffer) => pdfPageCount(pdf) <= naturalPages

  let lo = 0
  let hi = ONE_PAGE_PX
  let best = 0
  let bestPdf = naturalPdf

  const height = continuousHeight ? await continuousHeight() : null
  if (height && height > 0) {
    const guess = Math.floor(naturalPages * A4_PX - height)
    // Up to two pages: a closing block pushed onto a fresh last page needs the
    // spacer to fill the rest of the page before it as well.
    if (guess > 1 && guess < 2 * ONE_PAGE_PX) {
      const atGuess = await basePdf(guess)
      if (fits(atGuess)) {
        const above = await basePdf(guess + 1)
        return fits(above) ? above : atGuess
      }
      const below = await basePdf(guess - 1)
      if (fits(below)) return below
      hi = Math.min(ONE_PAGE_PX, guess - 2) // a block above was pushed — search below
    }
  }

  for (let i = 0; i < MAX_ITERS && lo <= hi; i++) {
    const mid = Math.floor((lo + hi) / 2)
    if (mid === 0) break
    const pdf = await basePdf(mid)
    if (!fits(pdf)) {
      hi = mid - 1 // this spacer spilled onto a new page — reduce
    } else {
      best = mid // fits — keep it and try to push further down
      bestPdf = pdf
      lo = mid + 1
    }
  }

  void best
  return bestPdf
}

export class RenderPdfError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message)
    this.name = 'RenderPdfError'
  }
}

export async function renderPdfFromUrl(
  targetUrl: string,
  opts: RenderPdfOptions = {},
): Promise<Buffer> {
  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | null = null
  const t = opts.timings
  let mark = Date.now()
  const lap = () => { const now = Date.now(); const ms = now - mark; mark = now; return ms }
  try {
    browser = await resolveBrowser()
    if (t) t.launchMs = lap()
    const page = await browser.newPage()

    if (opts.cookies && opts.cookies.length > 0) {
      await page.setCookie(...opts.cookies)
    }

    await page.emulateMediaType('print')

    // Quote / invoice / statement documents (the anchored ones) are drawn
    // entirely on the server. Lay them out at the A4 page width, and wait for
    // the page plus its images and web fonts — not for the network to go idle
    // (link prefetches, analytics, the preview toolbar), which cost ~3s a PDF.
    // Every other PDF keeps the old, cautious wait.
    const documentPage = !!opts.anchorClosingBlock
    if (documentPage) await page.setViewport({ width: 794, height: 1123 })

    const navResponse = await page.goto(targetUrl, {
      waitUntil: documentPage ? 'load' : 'networkidle0',
      timeout: opts.navigationTimeoutMs ?? 30_000,
    })

    if (documentPage && navResponse?.ok()) {
      await page.evaluate(async () => {
        const imgs = Array.from(document.images)
        imgs.forEach((img) => { img.loading = 'eager' })
        const ready = Promise.all([
          ...imgs.map((img) => img.complete ? null : new Promise((done) => {
            img.addEventListener('load', done, { once: true })
            img.addEventListener('error', done, { once: true })
          })),
          document.fonts.ready,
        ])
        await Promise.race([ready, new Promise((done) => setTimeout(done, 5000))])
      })
    }

    if (t) t.gotoMs = lap()

    if (!navResponse || !navResponse.ok()) {
      const status = navResponse?.status() ?? 0
      throw new RenderPdfError(`Print route returned ${status}`, 502)
    }

    const capture = async (): Promise<Buffer> => {
      const started = Date.now()
      const bytes = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
      })
      if (t) { t.captures += 1; t.captureMs += Date.now() - started }
      return Buffer.from(bytes)
    }

    // Default path: single capture, no DOM interaction — every non
    // quote/invoice route is completely unaffected.
    if (!opts.anchorClosingBlock) {
      return await capture()
    }

    // Anchor path (quote/invoice): render at a given spacer height, then let
    // anchorClosingBlock binary-search for the value that pins the closing
    // block to the bottom of the final page.
    const renderAt = async (spacerPx: number): Promise<Buffer> => {
      await page.evaluate((px) => {
        const el = document.querySelector('.doc-endspacer') as HTMLElement | null
        if (el) el.style.height = `${px}px`
      }, spacerPx)
      return capture()
    }
    const continuousHeight = () => page.evaluate(() => document.documentElement.scrollHeight)
    return await anchorClosingBlock(page, renderAt, continuousHeight)
  } finally {
    if (browser) await browser.close()
  }
}
