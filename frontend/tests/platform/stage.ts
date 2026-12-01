import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import type { Page } from '@playwright/test'
// What the frame writes on the window for the runner is declared beside the frame.
import type {} from '@/platform/kit/stage/frame'

/* What the four stage tests share: the folder scripts/platform/stage.mjs wrote (FP_STAGE), served from disk by answering every request here.
   No server, no port, no network: a request for anything the stage does not hold is written down and fails the test that made it. */
const STAGE = process.env.FP_STAGE ? resolve(process.env.FP_STAGE) : null
const TYPE: Readonly<Record<string, string>> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json' }
const ORIGIN = 'http://localhost'

/** The modules of the stage: folders under src/platform. None when FP_STAGE names no stage. */
export function ids(): string[] {
  if (STAGE === null) return []
  const list: unknown = JSON.parse(readFileSync(join(STAGE, 'ids.json'), 'utf8'))
  // The probe is pressed by tests/platform/act.mjs and is no module to look at.
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string' && x !== 'kit/probe') : []
}
export const staged = (): boolean => STAGE !== null
export interface StoryInfo { name: string; alone: boolean; noPicture: boolean; roles: readonly string[]; play: readonly { press: string; expect: string }[] }
export interface Opened { /** What the page said and asked for that it should not have. Empty when all is well. */ problems: string[]; stories: StoryInfo[]; density: boolean; surfaces: readonly string[] }
export type Query = Readonly<Record<string, string | undefined>>
/** Messages a development build of a library writes that say nothing about our code. */
const QUIET = [/You have Reduced Motion enabled on your device/, /Download the React DevTools/]

/** Serves the stage to a page and writes down everything that is wrong with what it says or asks for. Call once per page, before open. */
export async function serve(page: Page): Promise<string[]> {
  const problems: string[] = []
  page.on('pageerror', (e) => problems.push(`error: ${e.message}`))
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !QUIET.some((q) => q.test(m.text()))) problems.push(`console ${m.type()}: ${m.text().slice(0, 300)}`) })
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url()), file = STAGE === null ? '' : join(STAGE, decodeURIComponent(url.pathname))
    if (url.origin === ORIGIN && file !== '' && existsSync(file) && statSync(file).isFile()) return route.fulfill({ path: file, contentType: TYPE[extname(file)] ?? 'application/octet-stream' })
    if (url.protocol === 'data:' || url.protocol === 'blob:') return route.continue()
    problems.push(`request: ${route.request().method()} ${url.href.slice(0, 200)}`)
    return route.fulfill({ status: 204, body: '' })
  })
  return problems
}
/** Opens one module, or one story of it, and waits until it is drawn. */
export async function open(page: Page, id: string, q: Query = {}): Promise<Omit<Opened, 'problems'>> {
  const query = new URLSearchParams({ id })
  for (const [k, v] of Object.entries(q)) if (v !== undefined) query.set(k, v)
  await page.goto(`${ORIGIN}/index.html?${query.toString()}`)
  await page.locator('[data-fp-ready]').first().waitFor({ state: 'attached', timeout: 20_000 })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  // A story is looked at when it has settled: every read is answered, but for those its story never answers, and what the answers changed is drawn.
  // A failed read fails at once on the stage, so a story of an error is seen as the error and never as the loading before it.
  await page.waitForFunction(() => (window.fpFetching?.() ?? 0) <= (window.fpHeld ?? 0), undefined, { timeout: 15_000 })
  await page.evaluate(() => new Promise<void>((done) => { requestAnimationFrame(() => requestAnimationFrame(() => done())) }))
  return page.evaluate(() => ({
    stories: Object.entries(window.fpStories ?? {}).map(([name, s]) => ({ name, alone: s.alone === true, noPicture: s.noPicture === true, roles: [...(s.roles ?? [])], play: [...(s.play ?? [])].map((p) => ({ press: p.press, expect: String(p.expect) })) })),
    density: window.fpModule?.density === true, surfaces: [...(window.fpModule?.surfaces ?? [])],
  }))
}
/** True for a module whose every story fills the page: a screen. */
export const isScreen = (id: string): boolean => /^(?:screens|brand-screens)\//.test(id)
/** The pages a module is looked at as: all its cells together, and each story that stands alone by itself. A screen has only the second kind. */
export function pagesOf(id: string, stories: readonly StoryInfo[]): { story: string | undefined; label: string; info: StoryInfo | null }[] {
  const alone = stories.filter((s) => s.alone || isScreen(id)).map((s) => ({ story: s.name, label: s.name, info: s }))
  // A module whose every story stands alone has no cells to draw together.
  return isScreen(id) || (stories.length > 0 && stories.every((s) => s.alone)) ? alone : [{ story: undefined, label: 'all', info: null }, ...alone]
}
/** A name a picture or a step can carry: the folder with dots. */
export const slug = (id: string): string => id.split('/').join('.')
