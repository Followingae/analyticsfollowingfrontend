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
