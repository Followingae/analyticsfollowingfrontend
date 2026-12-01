import { expect, test, type Page } from '@playwright/test'
import { ids, open, pagesOf, serve, staged } from './stage'

/* Every module of the stage, drawn as it is, calm and in forced colours, at 1280 and at 390. It fails on anything the page says (an error, a warning,
   an unkeyed list), on a request anywhere, on a story that asks for an answer it does not have, on a page wider than its window and on a story wider than its cell. */
const LOOKS = [{ name: 'as it is', query: {}, forced: false }, { name: 'calm', query: { motion: 'calm' }, forced: false }, { name: 'forced colours', query: {}, forced: true }] as const
const WIDTHS = [1280, 390] as const

/** What is wider than it may be: the page than its window, a story than the cell it is drawn in. */
async function overflow(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [], doc = document.documentElement
    if (doc.scrollWidth > window.innerWidth + 1) out.push(`the page is ${doc.scrollWidth} wide in a window of ${window.innerWidth}`)
    for (const cell of document.querySelectorAll<HTMLElement>('[data-fp-story]')) {
      if (cell.scrollWidth > cell.clientWidth + 1) out.push(`story "${cell.dataset.fpStory ?? ''}" is ${cell.scrollWidth} wide in a cell of ${cell.clientWidth}`)
    }
    return out
  })
}

test('the stage is given', () => { expect(staged(), 'FP_STAGE names the folder scripts/platform/stage.mjs wrote').toBe(true) })
/* The stage's self test. The Dirham sign is drawn by a face of its own that the stage copies beside the page. A stage whose face did not load would
   draw the fallback's glyph into every picture and nothing else would notice, so the sign is drawn here and the face that drew it is checked. */
test('the stage draws the Dirham sign with its own face', async ({ page }) => {
  const first = ids()[0]
  test.skip(first === undefined, 'The stage holds no module.')
  if (first === undefined) return
  const problems = await serve(page)
  await open(page, first)
  const drawn = await page.evaluate(async () => {
    const SIGN = String.fromCharCode(0x20c3)
    const span = (family: string | null): HTMLElement => {
      const el = document.createElement('span')
      el.className = 'dirham-sign'
      el.textContent = SIGN
      el.style.fontSize = '64px'
      if (family !== null) el.style.fontFamily = family
      document.body.append(el)
      return el
    }
    const ours = span(null), fallback = span('sans-serif'), family = getComputedStyle(ours).fontFamily
    const faces = await document.fonts.load(`64px ${family.split(',')[0] ?? ''}`, SIGN).catch(() => [])
    const out = { family, loaded: faces.filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')), width: ours.getBoundingClientRect().width, fallback: fallback.getBoundingClientRect().width }
    ours.remove()
    fallback.remove()
    return out
  })
  expect(drawn.family.replace(/"/g, ''), 'the class of the sign names the Dirham face first').toMatch(/^Dirham-Sans(?:,|$)/)
  expect(drawn.loaded, 'the Dirham face did not load on the stage: its file is missing from the fonts folder').toContain('Dirham-Sans')
  expect(drawn.width, 'the sign has no width').toBeGreaterThan(0)
  expect(drawn.width, 'the sign is as wide as the fallback draws it, so the fallback drew it').not.toBe(drawn.fallback)
  expect(problems).toEqual([])
})
for (const id of ids()) {
  test.describe(id, () => {
    for (const look of LOOKS) {
      test(look.name, async ({ page }) => {
        const problems = await serve(page)
        if (look.forced) await page.emulateMedia({ forcedColors: 'active' })
        const first = await open(page, id, look.query)
        for (const at of pagesOf(id, first.stories)) {
          for (const width of WIDTHS) {
            await test.step(`${at.label} at ${width}`, async () => {
              await page.setViewportSize({ width, height: 800 })
              await open(page, id, { ...look.query, story: at.story })
              // A story that never answers stays as it is; anything else has settled when nothing is pending for a moment.
              await page.waitForTimeout(150)
              expect([...problems, ...(await overflow(page))], `${id} ${at.label} at ${width}, ${look.name}`).toEqual([])
            })
          }
        }
      })
    }
  })
}
