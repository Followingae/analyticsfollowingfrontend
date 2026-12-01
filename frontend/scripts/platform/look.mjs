/* A look at one's own work before handing it off: the stories of the named folders are staged as the tests stage them and pictured light, dark,
   compact, at phone width and on every surface the module lists. No build, no server, no port. The pictures go into a folder outside the
   repository; its path and what each page said are printed. Nothing is compared here: baselines are the integrator's (gate.mjs --baseline).
   node scripts/platform/look.mjs <folder> [<folder>...] [--story <name>] [--out <folder>]            (from the folder that holds src)
   or through the gate: node scripts/platform/gate.mjs --look <folder> [--story <name>] */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import './ts-hooks.mjs'
import { stage } from './stage.mjs'

const posix = (p) => p.split(path.sep).join('/')
/** The looks every module is seen in. A surface the module lists is added light and dark. */
export const LOOKS = [
  { name: 'light', query: {}, width: 1280 },
  { name: 'dark', query: { theme: 'dark' }, width: 1280 },
  { name: 'compact', query: { density: 'compact' }, width: 1280 },
  { name: 'phone', query: {}, width: 390 },
]

export async function look({ root, folders, story = null, out }) {
  const made = path.join(os.tmpdir(), `fp-look-stage-${path.basename(path.dirname(root))}-${process.pid}`)
  const named = folders.map((f) => posix(f).replace(/\/$/, '').replace(/^src\/platform\//, ''))
  for (const f of named) if (!fs.existsSync(path.join(root, 'src/platform', f))) throw new Error(`look: "${f}" is no folder under src/platform.`)
  // The same door the tests use: it serves the stage from disk and writes down what the page says and asks for. It reads where the stage is when it is
  // loaded, and it is loaded before the bundler, which takes Node's warnings into its own hands.
  process.env.FP_STAGE = made
  const { serve, open, pagesOf, slug } = await import(pathToFileURL(path.join(root, 'tests/platform/stage.ts')).href)
  const ids = await stage({ root, out: made, folders: named })
  if (ids.length === 0) { fs.rmSync(made, { recursive: true, force: true }); throw new Error('look: no story file in these folders.') }
  const { chromium } = [path.join(root, 'package.json'), path.join(root, '../package.json')].map((p) => createRequire(p)).reduce((got, req) => { if (got) return got; try { return req('@playwright/test') } catch { return null } }, null) ?? {}
  if (!chromium) throw new Error('look: @playwright/test is not installed here.')
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] }), lines = []
  try {
    for (const id of ids) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'en-GB', timezoneId: 'Asia/Dubai' }), said = await serve(page)
      const first = await open(page, id), pages = pagesOf(id, first.stories).filter((p) => story === null || p.story === story)
      if (story !== null && !first.stories.some((s) => s.name === story)) { lines.push(`${id}: has no story "${story}". Its stories: ${first.stories.map((s) => s.name).join(', ')}.`); await page.close(); continue }
      // A story that is a cell of the sheet is looked at alone when it was asked for by name.
      const wanted = story !== null && pages.length === 0 ? [{ story, label: story }] : pages
      const looks = [...LOOKS.filter((l) => l.name !== 'compact' || first.density), ...first.surfaces.flatMap((s) => [{ name: s, query: { surface: s }, width: 1280 }, { name: `${s}-dark`, query: { surface: s, theme: 'dark' }, width: 1280 }])]
      for (const at of wanted) {
        const roles = first.stories.find((s) => s.name === at.story)?.roles ?? []
        for (const l of looks) for (const role of at.story !== undefined && roles.length > 0 ? roles : [null]) {
          said.length = 0
          await page.setViewportSize({ width: l.width, height: 800 })
          await open(page, id, { ...l.query, story: at.story, ...(role === null ? {} : { role }) })
          const file = path.join(out, `${slug(id)}.${at.label}${role === null ? '' : `.${role}`}.${l.name}.png`)
          await page.screenshot({ path: file, fullPage: true, animations: 'disabled', caret: 'hide' })
          const asked = await page.evaluate(() => (window.fpAsked ?? []).map((a) => a.key)), words = (await page.locator('body').innerText()).replace(/\s+/g, ' ').trim()
          lines.push(`${posix(file)}`)
          if (l.name === 'light') lines.push(`  reads: ${words.slice(0, 240)}${words.length > 240 ? ' ...' : ''}`, ...(asked.length ? [`  asked: ${asked.join(', ')}`] : []))
          for (const s of said) lines.push(`  SAID ${s}`)
        }
      }
      await page.close()
    }
  } finally { await browser.close(); fs.rmSync(made, { recursive: true, force: true }) }
  return { lines, pictures: lines.filter((l) => l.endsWith('.png')).length, said: lines.filter((l) => l.startsWith('  SAID ')).length }
}

if (process.argv[1] && posix(path.resolve(process.argv[1])) === posix(import.meta.filename)) {
  const argv = process.argv.slice(2), value = (name) => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1] ?? null }
  const folders = argv.filter((a, i) => !a.startsWith('--') && !['--story', '--out'].includes(argv[i - 1]))
  if (folders.length === 0) { console.log('Name the folders: node scripts/platform/look.mjs core/data/status-chip [--story long-name] [--out <folder>]'); process.exit(2) }
  try {
    const out = path.resolve(value('--out') ?? path.join(os.tmpdir(), `fp-look-${path.basename(path.dirname(process.cwd()))}`))
    const r = await look({ root: process.cwd(), folders, story: value('--story'), out })
    for (const l of r.lines) console.log(l)
    console.log(`look: ${r.pictures} pictures in ${posix(out)}${r.said ? `, and the pages said ${r.said} things the tests will fail on` : ''}`)
  } catch (e) { console.log(e instanceof Error ? e.message : String(e)); process.exit(1) }
}
