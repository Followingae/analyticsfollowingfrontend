import { expect, test } from '@playwright/test'
import { API_ROOT, PATH } from '@/platform/data/wire.pure'
import { AREAS } from '@/platform/switches/areas'
import { COOKIE } from '@/platform/switches/rules'
import { origin, signIn } from '../sign-in'

/* Speed of the pages of ready areas, on a started production build with the processor slowed four times and one worker, alone on the PC.
   Held here for every page without a record in its address: how many requests of the platform it makes on open, how long it takes with warm data,
   and how far it shifts from skeleton to content. What a press costs on one screen is measured by that area's own flows. */
const SLOW = 4, WARM_MS = 1000, SHIFT = 0.01
/** Requests a page may make on open, after the person is known. The bell, the counts and the switches are warmed beside that and not counted. */
const ASKS: Readonly<Record<string, number>> = { board: 1, home: 5 }
const BESIDE = [PATH.me, PATH.areas, PATH.counts, PATH.prefs]
const ready = AREAS.filter((a) => a.ready && a.root === 'console')
const pages = ready.flatMap((a) => a.screens.filter(([at]) => !at.includes(':')).map(([at, page, template]) => ({ at: at.startsWith('=') ? at.slice(1) : `/work${at}`, page, template })))
declare global { interface Window { fpShift?: number } }

test.describe.configure({ mode: 'serial' })
test('there are pages to measure', () => { test.skip(pages.length === 0, 'No area is ready yet.') })
for (const p of pages) {
  test(`${p.page}: requests on open, warm load and shift`, async ({ context, page }) => {
    await signIn(context, 'founder')
    await context.addCookies([{ name: COOKIE, value: ready.map((a) => a.key).sort().join('.'), url: origin() }])
    await context.addInitScript(() => {
      window.fpShift = 0
      new PerformanceObserver((list) => { for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) window.fpShift = (window.fpShift ?? 0) + e.value }).observe({ type: 'layout-shift', buffered: true })
    })
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW })
    const asked: string[] = []
    page.on('request', (r) => { const u = new URL(r.url()); if (u.pathname.startsWith(API_ROOT) && !BESIDE.some((b) => u.pathname === API_ROOT + b)) asked.push(`${r.method()} ${u.pathname.slice(API_ROOT.length)}`) })
    await page.goto(origin() + p.at)
    await page.locator('#fp-main h1').first().waitFor()
    await page.waitForLoadState('networkidle')
    expect(asked, `${p.page} asks on open`).toHaveLength(Math.min(asked.length, ASKS[p.template] ?? 3))
    // Again, now that the answers are kept: from the address to the heading.
    const from = Date.now()
    await page.goto(origin() + p.at)
    await page.locator('#fp-main h1').first().waitFor()
    expect(Date.now() - from, `${p.page} with warm data`).toBeLessThanOrEqual(WARM_MS)
    await page.waitForLoadState('networkidle')
    expect(await page.evaluate(() => window.fpShift ?? 0), `${p.page} shifts from skeleton to content`).toBeLessThanOrEqual(SHIFT)
  })
}
