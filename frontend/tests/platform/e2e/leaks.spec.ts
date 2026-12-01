import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { AREAS } from '@/platform/switches/areas'
import { COOKIE } from '@/platform/switches/rules'
import { logins, origin, signIn, type Who } from '../sign-in'

/** Pages of clients, merchants, creators and the public must stay exactly as the tag's build draws them: with every area off, for a login that may only look
 *  whatever is on, and after a page of the console was open in the same tab. FP_RECORD (any value) takes the pictures, from a build of the tag;
 *  without it the build under test is held against them, to the byte. They live under FP_SNAPSHOTS, outside the repository. */
const RECORD = (process.env.FP_RECORD ?? '') !== '', HOME = process.env.FP_SNAPSHOTS ?? '', TOKEN = 'not-a-token'
const PUBLIC = ['/login', '/auth/register', '/auth/reset-password', '/pricing', '/how', '/guide', '/welcome', '/unauthorized', `/p/${TOKEN}`, `/e/${TOKEN}`, `/brief/${TOKEN}`, `/v/${TOKEN}`]
const BRAND = ['/dashboard', '/campaigns', '/campaigns/new', '/proposals', '/creators', '/discover', '/my-lists', '/billing', '/billing/invoices', '/settings']
const MERCHANT = ['/merchant/campaign', '/merchant/campaign/new']
const LOOKS = [
  { name: 'light', dark: false, size: { width: 1280, height: 800 } },
  { name: 'dark', dark: true, size: { width: 1280, height: 800 } },
  { name: 'phone', dark: false, size: { width: 390, height: 844 } },
] as const
const ready = AREAS.filter((a) => a.ready).map((a) => a.key).sort()
const fileOf = (set: string, look: string, at: string): string => join(HOME, 'leaks', set, look, `${at.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-') || 'home'}.png`)
/** The same instant in both builds, so "2 days ago" is the same sentence, and nothing that moves. */
async function still(context: BrowserContext, page: Page, look: (typeof LOOKS)[number]): Promise<void> {
  await context.addInitScript((theme) => { window.localStorage.setItem('theme', theme ?? 'light') }, look.dark ? 'dark' : 'light')
  await page.clock.setFixedTime(new Date('2026-12-01T08:00:00Z'))
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: look.dark ? 'dark' : 'light' })
  await page.setViewportSize(look.size)
}
/** A page is drawn when two pictures of it in a row are the same: what arrives late has arrived then. null: it never came to rest. */
async function picture(page: Page, at: string): Promise<Buffer | null> {
  await page.goto(origin() + at)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  const shot = () => page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' })
  let last = await shot()
  for (let n = 0; n < 20; n++) { await page.waitForTimeout(500); const next = await shot(); if (next.equals(last)) return next; last = next }
  return null
}
/** One set of pages in one look: taken, or held against what was taken. What differs is written beside the picture it differs from.
 *  A page that does not come to rest in the tag's own build cannot be held to the pixel by anybody: it is marked when the pictures are taken, and named here. */
async function hold(page: Page, set: string, look: string, pages: readonly string[], before?: () => Promise<void>): Promise<void> {
  const differs: string[] = []
  // A page whose address the sealed server does not let in comes to rest at its failure, and that is no picture to hold anybody against: the tag's build is pictured from the same port as every other.
  const server = process.env.FP_SERVER ?? ''
  if (server !== '') expect((await page.request.get(`${server}/health`, { headers: { Origin: origin() } })).headers()['access-control-allow-origin'], `the sealed server lets ${origin()} in`).toBe(origin())
  for (const at of pages) {
    const file = fileOf(set, look, at), restless = file.replace(/\.png$/, '.restless')
    /** One visit, from the start, and what the page came to rest at. */
    const visit = async (): Promise<Buffer | null> => { if (before) await before(); return picture(page, at) }
    if (RECORD) {
      // Taken until two visits were the same, five at most: only a page that comes to rest at the same picture can be held against later.
      const seen: Buffer[] = []
      let same: Buffer | null = null
      for (let n = 0; n < 5 && same === null; n++) { const now = await visit(); if (now === null) continue; if (seen.some((s) => s.equals(now))) same = now; else seen.push(now) }
      mkdirSync(dirname(file), { recursive: true }); rmSync(file, { force: true }); rmSync(restless, { force: true })
      writeFileSync(same === null ? restless : file, same ?? '')
      continue
    }
    if (existsSync(restless)) { test.info().annotations.push({ type: 'restless', description: `${set} ${look} ${at}` }); continue }
    if (!existsSync(file)) { differs.push(`${at}: no picture of the tag's build`); continue }
    // Three visits at most: a busy PC may draw a page of today in another order once. A page that changed is never equal to the byte.
    const was = readFileSync(file)
    let now = await visit()
    for (let n = 1; n < 3 && !(now?.equals(was) ?? false); n++) now = await visit()
    if (now === null) { differs.push(`${at}: never came to rest`); continue }
    if (!was.equals(now)) { writeFileSync(file.replace(/\.png$/, '.now.png'), now); differs.push(at) }
    // A client is never asked to put the team's app on a home screen.
    expect(await page.locator('link[rel="manifest"], link[rel="apple-touch-icon"][href^="/platform/"]').count(), `${at} links the team's app`).toBe(0)
    expect(await page.locator('html[data-surface]').count(), `${at} has the console's marks on its root`).toBe(0)
  }
  expect(differs).toEqual([])
}
/** A login of a kind, by its address in the environment, or the first client the sealed server lists. null: none is known, and the test says so. */
async function loginOf(context: BrowserContext, kind: 'FP_BRAND' | 'FP_MERCHANT' | 'FP_VIEW_ONLY'): Promise<Who | null> {
  const given = process.env[kind]
  if (given !== undefined && given !== '') return { email: given }
  if (kind !== 'FP_BRAND') return null
  const first = (await logins(context.request)).find((p) => p.staff_role === null && p.role.startsWith('brand'))
  return first === undefined ? null : { email: first.email }
}

test.describe('pages that are not ours stay as they are', () => {
  test.skip(HOME === '', 'FP_SNAPSHOTS is not set.')
  for (const look of LOOKS) {
    test(`public and creator pages, ${look.name}`, async ({ context, page }) => {
      test.setTimeout(600_000)
      await still(context, page, look)
      await hold(page, 'public', look.name, PUBLIC)
    })
    test(`a client's pages, ${look.name}`, async ({ context, page }) => {
      test.setTimeout(600_000)
      const who = await loginOf(context, 'FP_BRAND')
      test.skip(who === null, 'No client login is known.')
      if (who === null) return
      await signIn(context, who)
      await still(context, page, look)
      await hold(page, 'brand', look.name, BRAND)
    })
    test(`a merchant's pages, ${look.name}`, async ({ context, page }) => {
      test.setTimeout(600_000)
      const who = await loginOf(context, 'FP_MERCHANT')
      test.skip(who === null, 'FP_MERCHANT names no login.')
      if (who === null) return
      await signIn(context, who)
      await still(context, page, look)
      await hold(page, 'merchant', look.name, MERCHANT)
    })
    test(`a login that may only look, whatever is on, ${look.name}`, async ({ context, page }) => {
      test.setTimeout(600_000)
      const who = await loginOf(context, 'FP_VIEW_ONLY')
      test.skip(who === null, 'FP_VIEW_ONLY names no login.')
      if (who === null) return
      await signIn(context, who)
      // The pictures are taken without the cookie. Held against them with every ready area named in it: nothing may change.
      if (!RECORD && ready.length > 0) await context.addCookies([{ name: COOKIE, value: ready.join('.'), url: origin() }])
      await still(context, page, look)
      await hold(page, 'view-only', look.name, ['/dashboard', '/proposals'])
    })
  }
  test('after a page of the console was open in the same tab', async ({ context, page }) => {
    test.setTimeout(600_000)
    await signIn(context, 'founder')
    await still(context, page, LOOKS[0])
    await hold(page, 'after-console', 'light', ['/pricing', '/how', '/guide'], async () => { await page.goto(`${origin()}/work/today`); await page.waitForLoadState('networkidle') })
  })
})

test.describe('a client\'s shell with its area on', () => {
  const brand = AREAS.filter((a) => a.ready && a.root === 'brand')
  test.skip(RECORD || brand.length === 0, 'No area of a client is ready.')
  for (const a of brand) {
    test(`axe inside the shell: ${a.key}`, async ({ context, page }) => {
      const who = await loginOf(context, 'FP_BRAND'), first = a.screens.find(([at]) => !at.includes(':'))?.[0]
      test.skip(who === null || first === undefined, 'No client login, or no page without a record.')
      if (who === null || first === undefined) return
      await signIn(context, who)
      await context.addCookies([{ name: COOKIE, value: ready.join('.'), url: origin() }])
      await page.goto(origin() + first.replace(/^=/, ''))
      await page.waitForSelector('[data-surface]')
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
      const found = await page.evaluate(async () => {
        const axe = (window as unknown as { axe: { run: (root: string, o: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe
        return (await axe.run('[data-surface]', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v) => `${v.id} (${v.nodes.length})`)
      })
      expect(found).toEqual([])
    })
  }
})
