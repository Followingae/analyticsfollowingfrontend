/* Budgets over the build that stands in .next: what a page of ours costs over the shell, the shell over the root, a first load, the scope's
   stylesheet. Only pages of ready areas can fail; the rest is reported. With FP_TAG_BUILD (the .next of a build of the tag) today's pages are held
   against themselves: an old internal page may grow by the switch, a page of a client by 1 KB (measured in W0: up to 0.8 KB, the chunk table of the shared runtime).
   node scripts/platform/budgets.mjs            (from the folder that holds src, after next build) */
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { pathToFileURL } from 'node:url'
import './ts-hooks.mjs'
import { started } from './ours.mjs'

const KB = 1024
export const LIMIT = { root: 174, shell: 75, light: 40, heavy: 55, first: 290, scope: 6, sheet: 12, old: 3, client: 1 }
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

export async function budgets({ root, tagBuild }) {
  const dir = path.join(root, '.next'), problems = [], lines = []
  if (!fs.existsSync(path.join(dir, 'app-build-manifest.json'))) return { problems: ['There is no build in .next. Budgets are measured after next build.'], lines }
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
  if (!tagBuild) { lines.push('today\'s pages against the tag: not measured (FP_TAG_BUILD names no build of the tag)'); return { problems, lines } }
  const tag = sizes(tagBuild)
  const sheet = sum(rootFiles, /\.css$/) - tag.sum(tag.manifest['/layout'] ?? [], /\.css$/)
  lines.push(`the global stylesheet grew by ${kb(sheet)} (limit ${LIMIT.sheet})`)
  if (sheet > LIMIT.sheet * KB) problems.push(`The global stylesheet grew by ${kb(sheet)}. The limit is ${LIMIT.sheet} KB.`)
  let worstOld = 0, worstClient = 0
  for (const [route, files] of Object.entries(tag.manifest)) {
    if (!route.endsWith('/page') || !manifest[route]) continue
    const grew = sum(manifest[route]) - tag.sum(files), internal = INTERNAL.test(route), limit = internal ? LIMIT.old : LIMIT.client
    if (internal) worstOld = Math.max(worstOld, grew); else worstClient = Math.max(worstClient, grew)
    if (grew > limit * KB) problems.push(`${route} grew by ${kb(grew)} against the tag. ${internal ? `An old internal page may grow by ${LIMIT.old} KB, the switch.` : 'A page of a client, a creator or the public may grow by 1 KB, where a slot stands.'}`)
  }
  lines.push(`old internal pages grew by ${kb(worstOld)} at most (limit ${LIMIT.old}), other pages of today by ${kb(worstClient)} at most (limit ${LIMIT.client})`)
  return { problems, lines }
}

if (started(import.meta)) {
  const r = await budgets({ root: process.cwd(), tagBuild: process.env.FP_TAG_BUILD })
  for (const l of r.lines) console.log(`  ${l}`)
  for (const p of r.problems) console.log(p)
  console.log(r.problems.length ? `budgets: ${r.problems.length} to fix` : 'budgets: ok')
  process.exit(r.problems.length ? 1 : 0)
}
