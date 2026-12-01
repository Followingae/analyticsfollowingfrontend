import { expect, test, type Page } from '@playwright/test'
import { ids, open, pagesOf, serve, staged, type StoryInfo } from './stage'

/* Every control of every module is reached with Tab, or with the arrow keys inside a group whose one tab stop was reached (grid, tabs, menu,
   radio group, toolbar, listbox, tree), and shows a ring when it is. Then every `play` of a story is played from the story's first control. */
const MARK = 'data-fp-key-seen'

/** Marks the focused control as seen and says whether it shows a ring. Null when nothing of the page has the focus. */
const look = (page: Page): Promise<{ name: string; ring: boolean } | null> => page.evaluate((mark) => {
  const el = document.activeElement
  if (!(el instanceof HTMLElement) || el === document.body) return null
  el.setAttribute(mark, '')
  const s = getComputedStyle(el)
  const outline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 && !/rgba?\(0, 0, 0, 0\)|transparent/.test(s.outlineColor)
  return { name: (el.getAttribute('aria-label') ?? el.textContent ?? el.tagName).trim().slice(0, 40) || el.tagName, ring: outline }
}, MARK)

/** A ring may arrive over the instant duration of a state layer, so a control without one is looked at again for half a second before it is called bare. */
async function seen(page: Page): Promise<{ name: string; ring: boolean } | null> {
  let at = await look(page)
  for (let n = 0; n < 5 && at !== null && !at.ring; n++) { await page.waitForTimeout(100); at = await look(page) }
  return at
}
/** Walks the page with Tab, and each group it enters with the arrows, and answers what was never reached or had no ring. */
async function walk(page: Page): Promise<string[]> {
  const count = await page.evaluate(() => document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex], [role="tab"], [role="menuitem"], [role="radio"], [role="option"], [role="gridcell"], [role="row"]').length)
  const problems: string[] = []
  await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); window.scrollTo(0, 0) })
  for (let i = 0; i < count + 5; i++) {
    await page.keyboard.press('Tab')
    const at = await seen(page)
    if (at === null) break
    if (!at.ring) problems.push(`no ring on "${at.name}"`)
    const group = await page.evaluate(() => document.activeElement?.closest('[role="grid"], [role="tablist"], [role="menu"], [role="menubar"], [role="radiogroup"], [role="toolbar"], [role="listbox"], [role="tree"]')?.querySelectorAll('[tabindex="-1"]').length ?? 0)
    for (const key of group > 0 ? ['ArrowRight', 'ArrowDown'] : []) {
      for (let n = 0; n < group + 1; n++) {
        await page.keyboard.press(key)
        const inside = await seen(page)
        if (inside !== null && !inside.ring) problems.push(`no ring on "${inside.name}"`)
      }
    }
  }
  const missed = await page.evaluate((mark) => {
    const all = [...document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [role="grid"] [tabindex="-1"], [role="tablist"] [tabindex="-1"], [role="menu"] [tabindex="-1"], [role="radiogroup"] [tabindex="-1"], [role="toolbar"] [tabindex="-1"], [role="listbox"] [tabindex="-1"]')]
    const live = (el: HTMLElement) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true' && el.closest('[inert], [hidden], [aria-hidden="true"]') === null && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !(el instanceof HTMLInputElement && el.type === 'hidden') && !(el.tagName !== 'A' && el.getAttribute('tabindex') === '-1' && el.closest('[role]') === null)
    return all.filter((el) => live(el) && !el.hasAttribute(mark)).map((el) => `never reached: <${el.tagName.toLowerCase()}> "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}"`)
  }, MARK)
  return [...new Set([...problems, ...missed])]
}

/** One step of a play holds when what it expects is true: a text is seen, the focus is on a name, something of that name is open, or a text is gone. */
async function holds(page: Page, want: string): Promise<boolean> {
  const cut = want.indexOf('='), kind = want.slice(0, cut), value = want.slice(cut + 1)
  if (kind === 'text') return page.getByText(value, { exact: false }).first().isVisible()
  if (kind === 'gone') return (await page.getByText(value, { exact: false }).filter({ visible: true }).count()) === 0
  if (kind === 'focus') return page.evaluate((v) => { const el = document.activeElement; return el instanceof HTMLElement && [el.getAttribute('aria-label'), el.textContent, el instanceof HTMLInputElement ? el.value : null, el.id].some((x) => (x ?? '').trim().includes(v)) }, value)
  if (kind === 'open') return page.evaluate((v) => [...document.querySelectorAll<HTMLElement>('[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [role="tooltip"], [data-state="open"]')].some((el) => el.getClientRects().length > 0 && ((el.getAttribute('aria-label') ?? '') + (el.textContent ?? '')).includes(v)), value)
  return false
}
async function play(page: Page, id: string, story: StoryInfo): Promise<void> {
  await open(page, id, { story: story.name })
  await page.locator(`[data-fp-story="${story.name}"]`).first().locator('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])').first().focus()
  for (const step of story.play) {
    await page.keyboard.press(step.press)
    await expect.poll(() => holds(page, step.expect), { message: `${id} ${story.name}: after ${step.press}, ${step.expect}`, timeout: 3_000 }).toBe(true)
  }
}

test('the stage is given', () => { expect(staged(), 'FP_STAGE names the folder scripts/platform/stage.mjs wrote').toBe(true) })
for (const id of ids()) {
  test(id, async ({ page }) => {
    await serve(page)
    const first = await open(page, id)
    for (const at of pagesOf(id, first.stories)) {
      await test.step(`Tab through ${at.label}`, async () => {
        await open(page, id, { story: at.story })
        expect(await walk(page), `${id} ${at.label}`).toEqual([])
      })
    }
    for (const story of first.stories.filter((s) => s.play.length > 0)) await test.step(`play ${story.name}`, () => play(page, id, story))
  })
}
