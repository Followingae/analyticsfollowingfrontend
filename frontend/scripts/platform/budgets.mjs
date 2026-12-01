/* Budgets over the build that stands in .next: what a page of ours costs over the shell, the shell over the root, a first load, the scope's
   stylesheet. Only pages of ready areas can fail; the rest is reported. With FP_TAG_BUILD (the .next of a build of the tag) today's pages are held
   against themselves: none loads code of ours first, the middle page may grow by 1.5 KB (measured: 0.2 to 1.0 KB), and one page by what the bundler moves
   between shared chunks (measured: 6.6 KB at most, while another page lost 0.8). With FP_TAG_BUILD the global stylesheet is held as well.
   A first load is the root layout, every layout on the way down and the page. Run after every build of the full gate, from wave 0 on.
   node scripts/platform/budgets.mjs            (from the folder that holds src, after next build) */
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { pathToFileURL } from 'node:url'
import './ts-hooks.mjs'
import { started } from './ours.mjs'

const KB = 1024
export const LIMIT = { root: 174, shell: 75, light: 40, heavy: 55, first: 290, scope: 6, sheet: 12, middle: 1.5, moved: 8 }
/** What code of ours carries wherever it stands: its marks, its prefix, its values. */
const OURS_IN = /data-fp-|data-surface|--fp-|\/api\/platform\/v1|NEXT_PUBLIC_PLATFORM/
/** Templates whose page may weigh 40 KB over the shell. Every other template may weigh 55. */
const LIGHT = new Set(['index', 'decide', 'chase', 'report', 'settings', 'document'])
const INTERNAL = /^\/(?:work|superadmin|ops|staff|admin)\//

function sizes(dir) {
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'app-build-manifest.json'), 'utf8')).pages, seen = new Map()
  const gz = (f) => { if (!seen.has(f)) seen.set(f, fs.existsSync(path.join(dir, f)) ? zlib.gzipSync(fs.readFileSync(path.join(dir, f))).length : 0); return seen.get(f) }
  const sum = (files, kind = /\.js$/) => files.filter((f) => kind.test(f)).reduce((n, f) => n + gz(f), 0)
  return { manifest, sum }
}
const kb = (n) => `${(n / KB).toFixed(1)} KB`
/** Everything a person downloads to see a page first: the root layout, every layout and template on the way down, and the page. What a layout of today
 *  imports is in the layout's files, never in the page's, so a sum over the page alone would not see it. */
export function firstLoad(manifest, route) {
  const parts = route.split('/').slice(1, -1), files = new Set(manifest['/layout'] ?? [])
  for (let i = 1; i <= parts.length; i++) for (const kind of ['layout', 'template']) for (const f of manifest[`/${parts.slice(0, i).join('/')}/${kind}`] ?? []) files.add(f)
  for (const f of manifest[route] ?? []) files.add(f)
  return [...files]
}

export async function budgets({ root, tagBuild }) {
  const dir = path.join(root, '.next'), problems = [], lines = []
  if (!fs.existsSync(path.join(dir, 'app-build-manifest.json'))) return { problems: ['There is no build in .next. Budgets are measured after next build.'], lines, today: '' }
  const { AREAS } = await import(pathToFileURL(path.join(root, 'src/platform/switches/areas/index.ts')).href)
  const { manifest, sum } = sizes(dir), rootFiles = manifest['/layout'] ?? []
  const over = (files, base) => files.filter((f) => !base.includes(f))
  lines.push(`root layout ${kb(sum(rootFiles))} (limit ${LIMIT.root}, not ours)`)
  const shellFiles = [...new Set([...(manifest['/platform/layout'] ?? []), ...(manifest['/platform/(console)/layout'] ?? [])])]
  const shell = sum(over(shellFiles, rootFiles))
  lines.push(`console shell over the root ${kb(shell)} (limit ${LIMIT.shell})`)
  const ready = new Map()
  for (const a of AREAS) for (const [, page, template] of a.screens) ready.set(`${a.root}:${page}`, { on: a.ready, template })
  if ([...ready.values()].some((r) => r.on) && shell > LIMIT.shell * KB) problems.push(`The console shell is ${kb(shell)} over the root. The limit is ${LIMIT.shell} KB: load what a first paint does not need with next/dynamic.`)
  for (const [route, files] of Object.entries(manifest)) {
    const m = /^\/platform\/\((console|brand|public)\)\/(.+)\/page$/.exec(route)
    if (!m || m[2].startsWith('kit-frame/')) continue
    const known = ready.get(`${m[1]}:${m[2]}`), limit = LIGHT.has(known?.template) ? LIMIT.light : LIMIT.heavy
    const own = sum(over(files, [...rootFiles, ...shellFiles])), first = sum(files)
    lines.push(`${m[2]} ${kb(own)} over the shell (limit ${limit}), first load ${kb(first)} (limit ${LIMIT.first})${known?.on ? '' : ', its area is not ready'}`)
    if (!known?.on) continue
    if (own > limit * KB) problems.push(`The page ${m[2]} is ${kb(own)} over the shell. The limit of its template is ${limit} KB.`)
    if (first > LIMIT.first * KB) problems.push(`The first load of ${m[2]} is ${kb(first)}. The limit is ${LIMIT.first} KB.`)
  }
  const scope = zlib.gzipSync(fs.readFileSync(path.join(root, 'src/platform/foundations/scope.css'))).length
  lines.push(`scope.css ${kb(scope)} (limit ${LIMIT.scope})`)
  if (scope > LIMIT.scope * KB) problems.push(`scope.css is ${kb(scope)}. The limit is ${LIMIT.scope} KB.`)
  if (!tagBuild || !fs.existsSync(path.join(tagBuild, 'app-build-manifest.json'))) { lines.push('today\'s pages against the tag: not measured (FP_TAG_BUILD names no build of the tag)'); return { problems, lines, today: 'today\'s pages NOT measured against the tag: FP_TAG_BUILD names no build of it' } }
  const tag = sizes(tagBuild)
  const sheet = sum(rootFiles, /\.css$/) - tag.sum(tag.manifest['/layout'] ?? [], /\.css$/)
  lines.push(`the global stylesheet grew by ${kb(sheet)} (limit ${LIMIT.sheet})`)
  if (sheet > LIMIT.sheet * KB) problems.push(`The global stylesheet grew by ${kb(sheet)}. The limit is ${LIMIT.sheet} KB.`)
  // No chunk a page of today loads first is code of ours: what every file of ours that does anything carries is looked for in each of them.
  const grown = { old: [], other: [] }, marked = new Set()
  for (const route of Object.keys(tag.manifest)) {
    if (!route.endsWith('/page') || !manifest[route]) continue
    const now = firstLoad(manifest, route), grew = sum(now) - tag.sum(firstLoad(tag.manifest, route))
    grown[INTERNAL.test(route) ? 'old' : 'other'].push(grew)
    if (grew > LIMIT.moved * KB) problems.push(`${route} grew by ${kb(grew)} against the tag. A page of today carries no code of ours; what the bundler moves between shared chunks may cost one page ${LIMIT.moved} KB at most.`)
    for (const f of now) if (f.endsWith('.js') && !marked.has(f) && OURS_IN.test(fs.readFileSync(path.join(dir, f), 'utf8'))) { marked.add(f); problems.push(`${f}: a page of today (${route}) loads it first, and it holds code of ours. Only the shell of switches/switch-sync and a slot may stand in a page of today; what works behind them is fetched with import().`) }
  }
  const said = []
  for (const [kind, name] of [['old', 'old internal pages'], ['other', 'other pages of today']]) {
    const by = grown[kind].sort((a, b) => a - b), middle = by[Math.floor(by.length / 2)] ?? 0, most = by.at(-1) ?? 0
    if (middle > LIMIT.middle * KB) problems.push(`${name}: half of them grew by ${kb(middle)} or more against the tag. The limit of the middle page is ${LIMIT.middle} KB: the chunk table of the shared runtime and the line of the switch or of a slot.`)
    said.push(`${name} +${kb(middle)} in the middle of ${LIMIT.middle}, +${kb(most)} at most of ${LIMIT.moved}`)
  }
  lines.push(...said)
  return { problems, lines, today: `against the tag: stylesheet +${kb(sheet)} of ${LIMIT.sheet}, ${said.join(', ')}` }
}

if (started(import.meta)) {
  const r = await budgets({ root: process.cwd(), tagBuild: process.env.FP_TAG_BUILD })
  for (const l of r.lines) console.log(`  ${l}`)
  for (const p of r.problems.slice(0, 40)) console.log(p)
  console.log(r.problems.length ? `budgets: ${r.problems.length} to fix` : `budgets: ok (${r.today})`)
  process.exit(r.problems.length ? 1 : 0)
}
