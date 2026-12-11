jest.mock('puppeteer-core', () => ({}))
jest.mock('@sparticuz/chromium', () => ({}))

import { anchorClosingBlock } from '@/lib/pdf/render-pdf'

// A fake renderer: the document has `natural` pages until the spacer passes
// `fits`, then it spills onto one more page. The "PDF" carries the spacer used.
function fakeRender(natural: number, fits: number) {
  const calls: number[] = []
  const render = async (px: number) => {
    calls.push(px)
    const pages = px <= fits ? natural : natural + 1
    return Buffer.from(`%PDF /Type /Pages /Count ${pages} spacer=${px}`, 'latin1')
  }
  return { calls, render }
}
const spacerOf = (pdf: Buffer) => Number(/spacer=(\d+)/.exec(pdf.toString('latin1'))![1])
const page = {} as Parameters<typeof anchorClosingBlock>[0]
const A4 = 297 * 96 / 25.4

describe('anchorClosingBlock', () => {
  it.each([437, 20, 800, 1100])('without an estimate: binary search lands flush (largest spacer that keeps the page count, %ipx)', async (fits) => {
    const { render } = fakeRender(2, fits)
    expect(spacerOf(await anchorClosingBlock(page, render))).toBe(fits)
  })

  it('falls back to the spacer-free render when no spacer fits', async () => {
    const { render } = fakeRender(3, 0)
    expect(spacerOf(await anchorClosingBlock(page, render))).toBe(0)
  })

  describe('fast path (estimate from the page height)', () => {
    it('exact estimate: flush in 3 captures (natural, guess, guess + 1)', async () => {
      const { calls, render } = fakeRender(1, 437)
      const pdf = await anchorClosingBlock(page, render, async () => Math.round(A4 - 437))
      expect(spacerOf(pdf)).toBe(437)
      expect(calls.length).toBeLessThanOrEqual(3)
    })

    it('estimate a pixel high (rounding): steps down and stays flush', async () => {
      const { calls, render } = fakeRender(1, 436)
      const pdf = await anchorClosingBlock(page, render, async () => Math.round(A4 - 437))
      expect(spacerOf(pdf)).toBe(436)
      expect(calls.length).toBeLessThanOrEqual(3)
    })

    it('closing block pushed onto a fresh last page: fills past one page height, still flush', async () => {
      const { render } = fakeRender(2, 1500)
      const pdf = await anchorClosingBlock(page, render, async () => Math.round(2 * A4 - 1500))
      expect(spacerOf(pdf)).toBe(1500)
    })

    it('a block above the spacer was pushed (estimate too high): searches below, never adds a page, lands flush', async () => {
      const { render } = fakeRender(2, 437)
      const pdf = await anchorClosingBlock(page, render, async () => Math.round(2 * A4 - 640))
      expect(spacerOf(pdf)).toBe(437)
    })

    it('no height (or nonsense) → the normal search', async () => {
      for (const h of [null, 0, 99999]) {
        const { render } = fakeRender(1, 300)
        expect(spacerOf(await anchorClosingBlock(page, render, async () => h))).toBe(300)
      }
    })
  })
})
