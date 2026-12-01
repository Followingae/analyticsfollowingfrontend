/* The import graph, read from the files as they are.
   1. Every import of every file of ours is held against the layer table, resolved to the file it leads to.
   2. From everything a client's page is made of (slots, the brand and public roots, their page groups) every static and dynamic import is followed:
      it never reaches the team's parts, the team's verbs, the team's registries, a team api folder, or a file of today that today's pages for
      clients do not load already.
   3. Today's code imports new code only by the lines that were added to it.
   4. The file a layout of today imports has no plain import of ours, so today's pages carry no code of the platform in their first load.
   node scripts/platform/graph.mjs            (from the folder that holds src) */
import { isOurs, started, walk } from './ours.mjs'
import { check } from './lint/layers.mjs'
import { where } from './lint/where.mjs'
import { chain, importsOf, reach, resolve } from './read.mjs'

const P = 'src/platform'
const CODE = /\.(?:tsx?|mts)$/
/** Where a client's bundle starts. */
const isBrandStart = (f) => (f.startsWith(`${P}/slots/`) || /^src\/platform\/shell\/(?:brand-root|public-root)\.tsx?$/.test(f) || f.startsWith('src/app/platform/(brand)/') || f.startsWith('src/app/platform/(public)/')) && !f.endsWith('.stories.tsx') && !f.endsWith('.test.mts')
/** What a client's bundle may never hold. */
const REFUSED = [
  [/^src\/platform\/domain\//, 'a part of the team that may know cost'], [/^src\/platform\/messaging\//, 'the team\'s Log and inbox'], [/^src\/platform\/state\/verbs\.ts$/, 'the list of the team\'s verbs'],
  [/^src\/platform\/generated\/(?:screens|sheets|peeks|commands|maps)\.ts$/, 'a registry of the team'], [/^src\/platform\/generated\/why\.json$/, 'the team\'s explanations'],
  [/^src\/platform\/api\/(?!brand\/|public\/)/, 'a team api folder'],
]
/** today's file: the new code it may import, by the lines that were added to it. The integrator adds the slots and the release with their lines. */
export const FROM_TODAY = {
  'next.config.ts': ['src/platform/switches/areas', 'src/platform/switches/rules'],
  'src/app/work/layout.tsx': ['src/platform/switches/switch-sync'], 'src/app/superadmin/layout.tsx': ['src/platform/switches/switch-sync'],
  'src/app/ops/layout.tsx': ['src/platform/switches/switch-sync'], 'src/app/staff/layout.tsx': ['src/platform/switches/switch-sync'],
}
/** Today's pages that are not the team's: what a client, a merchant, a creator or a visitor loads already. */
const INTERNAL = /^src\/app\/(?:work|superadmin|ops|staff|admin|platform)\//

export function graph({ root }) {
  const problems = [], ours = walk(root, [P, 'src/app/platform'], (f) => CODE.test(f))
  // 1. The layer table over resolved files.
  let edges = 0
  for (const f of ours) {
    const w = where(f)
    if (w.layer === null || w.free) continue
    for (const i of importsOf(root, f)) {
      edges++
      const to = resolve(root, f, i.spec)
      if (to?.endsWith('(missing)')) { problems.push(`${f}: imports "${i.spec}", which is no file.`); continue }
      if (i.typeOnly) continue
      const why = check(w, i.spec, i.dynamic ? 'dynamic' : 'static')
      if (why) problems.push(`${f}: ${why}`)
    }
  }
  // 2. What a client's page is made of.
  const starts = ours.filter(isBrandStart), today = walk(root, ['src'], (f) => !isOurs(f) && /\.(?:tsx?|jsx?)$/.test(f))
  const already = reach(root, today.filter((f) => /^src\/app\//.test(f) && !INTERNAL.test(f) && /\/(?:page|layout|template|loading|error|not-found)\.tsx?$/.test(f)), (f) => !isOurs(f))
  const from = reach(root, starts)
  for (const f of from.keys()) {
    const hit = REFUSED.find(([re]) => re.test(f))
    if (hit) problems.push(`A client's page reaches ${f} (${hit[1]}): ${chain(from, f).join(' > ')}`)
    else if (f.startsWith('src/') && !isOurs(f) && !already.has(f)) problems.push(`A client's page reaches ${f}, a file of today that today's pages for clients do not load: ${chain(from, f).join(' > ')}`)
  }
  // 3. Today's code and the new code.
  let doors = 0
  for (const f of [...today, 'next.config.ts']) {
    for (const i of importsOf(root, f)) {
      const to = resolve(root, f, i.spec)
      if (to === null || !isOurs(to.replace(/ \(missing\)$/, ''))) continue
      doors++
      const bare = to.replace(/\.(?:tsx?|mts)$/, '').replace(/\/index$/, '')
      if (!(FROM_TODAY[f] ?? []).includes(bare)) problems.push(`${f}: a file of today imports ${to}. Today's code imports new code only by the lines listed in scripts/platform/frozen.mjs and scripts/platform/graph.mjs.`)
    }
  }
  // 4. What a layout of today carries in its first load. The door it imports is a shell: it may import nothing of ours with a plain import,
  //    so today's pages weigh what they weighed. What works behind it is fetched with import() after the page stands.
  for (const door of new Set(Object.entries(FROM_TODAY).flatMap(([f, to]) => (f.startsWith('src/app/') ? to : [])))) {
    const file = ['.tsx', '.ts'].map((x) => door + x).find((f) => ours.includes(f))
    if (!file) { problems.push(`${door}: a layout of today imports it and it is no file.`); continue }
    for (const i of importsOf(root, file)) {
      const to = resolve(root, file, i.spec)
      if (!i.dynamic && !i.typeOnly && to !== null && isOurs(to.replace(/ \(missing\)$/, ''))) problems.push(`${file}: imports ${to} with a plain import. A layout of today loads this file, so it imports nothing of ours: fetch it with import() after the page stands.`)
    }
  }
  return { problems, files: ours.length, edges, brand: from.size, doors }
}

if (started(import.meta)) {
  const from = Date.now(), r = graph({ root: process.cwd() })
  for (const p of r.problems.slice(0, 60)) console.log(p)
  console.log(r.problems.length ? `graph: ${r.problems.length} to fix` : `graph: ok (${r.files} files, ${r.edges} imports inside the table, ${r.brand} files in a client's page, ${r.doors} imports from today's code, ${((Date.now() - from) / 1000).toFixed(1)} s)`)
  process.exit(r.problems.length ? 1 : 0)
}
