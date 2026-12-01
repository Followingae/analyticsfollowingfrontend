import { expect, test, type Page } from '@playwright/test'
import { ids, open, pagesOf, serve, staged, type StoryInfo } from './stage'

/* Every control of every module is reached with Tab, or with the arrow keys inside a group whose one tab stop was reached (grid, tabs, menu,
   radio group, toolbar, listbox, tree), and shows a ring when it is. Then every `play` of a story is played from the story's first control.
   Not counted as missed, because nobody is meant to stand on them: the box of a group that hands its focus to an item at once, the guards a
   focus scope puts at its edges, a row that is switched off (the arrows skip it; a blocked row keeps the focus and is counted), and the
   opener of a panel that keeps Tab inside itself while it is open. */
const MARK = 'data-fp-key-seen'
const AT = 'data-fp-key-at'
const GROUPS = ['grid', 'tablist', 'menu', 'menubar', 'radiogroup', 'toolbar', 'listbox', 'tree']
const GROUP = GROUPS.map((r) => `[role="${r}"]`).join(', ')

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
/** One arrow key. A group may move its focus a moment after the key, in a timer, so the walk waits until the focus has left the control it
 *  was on, for a fifth of a second at most: at the end of a group that does not turn round it stays where it is. */
async function arrow(page: Page, key: string): Promise<void> {
  await page.evaluate((at) => { document.activeElement?.setAttribute(at, '') }, AT)
  await page.keyboard.press(key)
  await page.evaluate((at) => new Promise<void>((done) => {
    const from = performance.now()
    const tick = () => {
      if (document.activeElement?.hasAttribute(at) === true && performance.now() - from < 200) { setTimeout(tick, 10); return }
      for (const el of document.querySelectorAll(`[${at}]`)) el.removeAttribute(at)
      done()
    }
    tick()
  }), AT)
}
/** Walks the page with Tab, and each group it enters with the arrows, and answers what was never reached or had no ring. */
async function walk(page: Page): Promise<string[]> {
  const count = await page.evaluate(() => document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex], [role="tab"], [role="menuitem"], [role="radio"], [role="option"], [role="gridcell"], [role="row"]').length)
  const problems: string[] = []
  await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); window.scrollTo(0, 0) })
  for (let i = 0; i < count + 5; i++) {
    await page.evaluate((at) => { document.activeElement?.setAttribute(at, '') }, AT)
    await page.keyboard.press('Tab')
    // held: Tab did not leave the control, as inside an open menu, so one walk of its group is the whole walk. known: its group was walked already.
    const [held, known] = await page.evaluate(([at, mark]) => {
      const el = document.activeElement, was = el?.hasAttribute(at) === true
      for (const e of document.querySelectorAll(`[${at}]`)) e.removeAttribute(at)
      return [was, el?.hasAttribute(mark) === true]
    }, [AT, MARK] as const)
    const at = await seen(page)
    if (at === null) break
    if (!at.ring) problems.push(`no ring on "${at.name}"`)
    if (known) { if (held) break; continue }
    // How many items the arrows can reach from here: those of every group of this kind in the same story, so two months side by side are one walk.
    const group = await page.evaluate((groups) => {
      const el = document.activeElement, role = el?.closest(groups)?.getAttribute('role') ?? null
      return role === null ? 0 : (el?.closest('[data-fp-story]') ?? document).querySelectorAll(`[role="${role}"] [tabindex="-1"]`).length
    }, GROUP)
    // Forward to the end, then back to the start: a group whose tab stop is in its middle (today in a month, the chosen row of a list) is walked whole.
    for (const key of group > 0 ? ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'] : []) {
      for (let n = 0; n < group + 1; n++) {
        await arrow(page, key)
        const inside = await seen(page)
        if (inside !== null && !inside.ring) problems.push(`no ring on "${inside.name}"`)
      }
    }
    if (held) break
  }
  const missed = await page.evaluate(([mark, groups]) => {
    const all = [...document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [role="grid"] [tabindex="-1"], [role="tablist"] [tabindex="-1"], [role="menu"] [tabindex="-1"], [role="radiogroup"] [tabindex="-1"], [role="toolbar"] [tabindex="-1"], [role="listbox"] [tabindex="-1"]')]
    const live = (el: HTMLElement) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true' && el.closest('[inert], [hidden], [aria-hidden="true"]') === null && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !(el instanceof HTMLInputElement && el.type === 'hidden') && !(el.tagName !== 'A' && el.getAttribute('tabindex') === '-1' && el.closest('[role]') === null)
    const hands = (el: HTMLElement) => el.matches(groups) && el.querySelector(`[${mark}]`) !== null
    const guard = (el: HTMLElement) => el.hasAttribute('data-radix-focus-guard')
    const off = (el: HTMLElement) => el.getAttribute('aria-disabled') === 'true' && el.hasAttribute('data-disabled')
    const panel = (el: HTMLElement) => el.getAttribute('aria-expanded') === 'true' ? document.getElementById(el.getAttribute('aria-controls') ?? '') : null
    const opener = (el: HTMLElement) => { const p = panel(el); return p !== null && p.matches('[role="dialog"], [role="menu"], [role="listbox"]') && p.querySelector(`[${mark}]`) !== null }
    return all.filter((el) => live(el) && !el.hasAttribute(mark) && !hands(el) && !guard(el) && !off(el) && !opener(el)).map((el) => `never reached: <${el.tagName.toLowerCase()}> "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}"`)
  }, [MARK, GROUP] as const)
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
