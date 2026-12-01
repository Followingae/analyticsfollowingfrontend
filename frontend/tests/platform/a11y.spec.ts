import { createRequire } from 'node:module'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { ids, open, pagesOf, serve, staged } from './stage'

/* axe-core over every module of the stage: WCAG 2.0, 2.1 and 2.2 at A and AA and best practice, light and dark, and on the surfaces the module lists. */
const AXE = createRequire(join(process.cwd(), '../package.json')).resolve('axe-core/axe.min.js')
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa', 'best-practice']
interface Finding { id: string; help: string; nodes: { target: unknown[]; failureSummary?: string }[] }
declare global { interface Window { axe?: { run: (root: Document, o: object) => Promise<{ violations: Finding[] }> } } }

/** sheet: the page draws one component once per story, so two of its landmarks may carry one name there. A page that stands alone is held to it.
 *  A menu or a list that is open stands in the portal and is no landmark, and while it is open the page behind it is hidden from assistive
 *  technology as it is behind a dialog. axe knows that of a dialog only, so with such a layer open these findings are not ours: the layer outside
 *  a landmark, and of the hidden page its controls, its main and its first heading. */
async function findings(page: Page, sheet: boolean): Promise<string[]> {
  await page.addScriptTag({ path: AXE })
  const found = await page.evaluate(async ([tags, unique]) => {
    const all = (await window.axe?.run(document, { runOnly: { type: 'tag', values: tags }, rules: { 'landmark-unique': { enabled: unique } }, resultTypes: ['violations'] }))?.violations ?? null
    if (all === null) return null
    const layers = [...document.querySelectorAll('[role="menu"][data-state="open"], [role="listbox"][data-state="open"]')].filter((el) => el.getClientRects().length > 0)
    if (layers.length === 0) return all
    const hidden = document.querySelector('[data-aria-hidden="true"]') !== null
    const behind = ['aria-hidden-focus', 'landmark-one-main', 'page-has-heading-one']
    const inLayer = (target: unknown[]) => { const el = typeof target[0] === 'string' ? document.querySelector(target[0]) : null; return el !== null && layers.some((l) => l.contains(el) || el.contains(l)) }
    return all.filter((v) => !(hidden && behind.includes(v.id))).map((v) => v.id === 'region' ? { ...v, nodes: v.nodes.filter((n) => !inLayer(n.target)) } : v)
  }, [TAGS, !sheet] as const)
  if (found === null) return ['axe did not load']
  return found.flatMap((v) => v.nodes.map((n) => `${v.id}: ${v.help} at ${n.target.map(String).join(' ')}`))
}

test('the stage is given', () => { expect(staged(), 'FP_STAGE names the folder scripts/platform/stage.mjs wrote').toBe(true) })
for (const id of ids()) {
  test(id, async ({ page }) => {
    await serve(page)
    const first = await open(page, id)
    const looks = [{ name: 'light', query: {} }, { name: 'dark', query: { theme: 'dark' } }, ...first.surfaces.flatMap((s) => [{ name: s, query: { surface: s } }, { name: `${s} dark`, query: { surface: s, theme: 'dark' } }])]
    for (const look of looks) {
      for (const at of pagesOf(id, first.stories)) {
        await test.step(`${at.label}, ${look.name}`, async () => {
          await open(page, id, { ...look.query, story: at.story })
          expect(await findings(page, at.story === undefined), `${id} ${at.label}, ${look.name}`).toEqual([])
        })
      }
    }
  })
}
