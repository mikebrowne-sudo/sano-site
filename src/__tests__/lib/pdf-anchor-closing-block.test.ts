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

describe('anchorClosingBlock', () => {
  it.each([437, 20, 800, 1100])('lands within 16px of the largest spacer that keeps the page count (fits ≤ %ipx)', async (fits) => {
    const { render } = fakeRender(2, fits)
    const pdf = await anchorClosingBlock(page, render)
    const used = spacerOf(pdf)
    expect(used).toBeLessThanOrEqual(fits) // never adds a page
    expect(fits - used).toBeLessThanOrEqual(16) // flush to within ~4mm
  })

  it('makes at most 8 captures (was 12), so a send stays inside the time limit', async () => {
    const { calls, render } = fakeRender(1, 437)
    await anchorClosingBlock(page, render)
    expect(calls.length).toBeLessThanOrEqual(8)
  })

  it('falls back to the spacer-free render when no spacer fits', async () => {
    const { render } = fakeRender(3, 0)
    const pdf = await anchorClosingBlock(page, render)
    expect(spacerOf(pdf)).toBe(0)
  })
})
