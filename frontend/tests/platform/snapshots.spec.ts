import { expect, test } from '@playwright/test'
import { ids, open, pagesOf, serve, slug, staged } from './stage'

/* A picture of every module in light, dark, compact where it says so, and at 390. Pictures live in FP_SNAPSHOTS, outside the repository, and are this
   PC's. A missing or a changed picture fails; only gate.mjs --baseline, run by a person who looked, accepts one. */
const PHONE = { width: 390, height: 800 } as const, DESK = { width: 1280, height: 800 } as const

test('the stage is given', () => { expect(staged(), 'FP_STAGE names the folder scripts/platform/stage.mjs wrote').toBe(true) })
for (const id of ids()) {
  test(id, async ({ page }) => {
    await serve(page)
    const first = await open(page, id)
    const looks = [
      { name: 'light', query: {}, size: DESK }, { name: 'dark', query: { theme: 'dark' }, size: DESK },
      ...(first.density ? [{ name: 'compact', query: { density: 'compact' }, size: DESK }] : []),
      { name: 'phone', query: {}, size: PHONE },
    ]
    const hidden = first.stories.filter((s) => s.noPicture)
    for (const at of pagesOf(id, first.stories).filter((p) => p.info === null || !p.info.noPicture)) {
      for (const look of looks) {
        await test.step(`${at.label}, ${look.name}`, async () => {
          await page.setViewportSize(look.size)
          await open(page, id, { ...look.query, motion: 'calm', story: at.story })
          await expect(page).toHaveScreenshot(`${slug(id)}${at.story === undefined ? '' : `.${at.story}`}.${look.name}.png`, { fullPage: true, mask: hidden.map((s) => page.locator(`[data-fp-story="${s.name}"]`)) })
        })
      }
    }
  })
}
