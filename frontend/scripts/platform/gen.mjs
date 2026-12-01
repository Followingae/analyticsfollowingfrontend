/* The registries: what screens, sheets, peeks, commands, (i) texts, state maps and story files exist, collected from the files beside them.
   Run by the integrator at a merge and committed; a builder never edits a shared list, and no generated file is part of a builder's gate.
   node scripts/platform/gen.mjs            writes src/platform/generated and the Kit's frame pages
   node scripts/platform/gen.mjs --check    writes nothing: fails when a generated file is behind its sources, or what they say does not fit together */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import './ts-hooks.mjs'
import { started, text, walk } from './ours.mjs'
import { folderOf, importsOf, resolve, storyFile } from './read.mjs'

const P = 'src/platform', G = `${P}/generated`, FRAMES = 'src/app/platform/(console)/kit-frame'
const camel = (s) => s.replace(/[-_.]+(\w)/g, (_, c) => c.toUpperCase())
const alias = (file) => `@/platform/${file.slice(P.length + 1).replace(/\.(?:tsx?|mts)$/, '')}`
const GROUP = { console: '(console)', brand: '(brand)', public: '(public)' }
/** Addresses of public and token pages: no area may draw or forward one. */
const PUBLIC = new Set(['p', 'e', 'tv', 'brief', 's', 'l', 'v', 'r', 'b', 'c', 'documents', 'how'])
const full = (at) => (at.startsWith('=') ? [at.slice(1)] : [`/work${at}`, `/superadmin${at}`])
const twice = (list) => [...new Set(list.filter((x, i) => list.indexOf(x) !== i))]
const lazy = (name, type, note, rows) => `import type { Modules } from '@/platform/shell/modules'\n\n/** ${note} Never edited by hand. */\nexport const ${name}: Modules['${type}'] = ${rows.length === 0 ? '{}' : `{\n${rows.map(([k, f]) => `  '${k}': () => import('${alias(f)}'),`).join('\n')}\n}`}\n`

export async function gen({ root }) {
  const problems = [], out = new Map()
  const load = async (file) => (await import(pathToFileURL(path.join(root, file)).href))
  const all = walk(root, [P])
  const catalogue = JSON.parse(text(path.join(root, P, 'kit/catalogue.json')))

  // Screens: the manifest beside each, held against the area files.
  const { AREAS } = await load(`${P}/switches/areas/index.ts`), { OUTSIDE } = await load(`${P}/switches/rules.ts`)
  const manifests = []
  for (const file of all.filter((f) => /^src\/platform\/screens\/[^/]+\/[^/]+\/screen\.ts$/.test(f))) {
    const m = (await load(file)).default, folder = folderOf(file).split('/').slice(1).join('/')
    if (!m || typeof m.id !== 'string') { problems.push(`${file}: exports no manifest by default.`); continue }
    if (m.id !== `${folder.split('/')[0]}.${camel(folder.split('/')[1] ?? '')}`) problems.push(`${file}: the id is "${m.id}", its folder says "${folder.split('/')[0]}.${camel(folder.split('/')[1] ?? '')}".`)
    manifests.push({ file, m })
  }
  manifests.sort((a, b) => (a.m.id < b.m.id ? -1 : 1))
  for (const key of ['id', 'name', 'page']) for (const v of twice(manifests.map((x) => x.m[key]))) problems.push(`Two screens have the ${key} "${v}": ${manifests.filter((x) => x.m[key] === v).map((x) => x.file).join(', ')}.`)
  const pages = new Map()
  for (const a of AREAS) for (const [, page] of a.screens) pages.set(`${a.root}:${page}`, a)
  const sources = AREAS.flatMap((a) => [...a.screens.map(([at, , , o]) => full(at).map((x) => `${x}${o?.query ? `?${o.query}` : ''}`)), ...a.forwards.map(([from, , o]) => full(from).map((x) => `${x}${o?.without ? ` without ${o.without}` : ''}`))].flat())
  for (const v of twice(sources)) problems.push(`The address ${v} is drawn or forwarded twice in src/platform/switches/areas.`)
  for (const s of sources) { const seg = s.split(/[/? ]/)[1]; if (PUBLIC.has(seg) || /^\/merchant(?:$|[? ])/.test(s)) problems.push(`The address ${s} is a public page of today. No area draws or forwards it.`) }
  for (const { file, m } of manifests) {
    if (!pages.has(`console:${m.page}`)) problems.push(`${file}: its page "${m.page}" has no address in any area file.`)
    if (m.nav?.under && !manifests.some((x) => x.m.id === m.nav.under)) problems.push(`${file}: it hangs under "${m.nav.under}", which no screen is.`)
  }
  for (const a of AREAS.filter((x) => x.ready)) {
    for (const page of new Set(a.screens.map(([, p]) => p))) {
      if (page.includes(':')) continue
      if (!fs.existsSync(path.join(root, 'src/app/platform', GROUP[a.root], page, 'page.tsx'))) problems.push(`The area ${a.key} is ready and its page ${page} has no page file.`)
      if (a.root === 'console' && !manifests.some((x) => x.m.page === page)) problems.push(`The area ${a.key} is ready and its page ${page} has no manifest.`)
    }
  }
  const outside = AREAS.some((a) => a.ready && a.root !== 'console')
  if (outside !== OUTSIDE) problems.push(`OUTSIDE in src/platform/switches/rules.ts is ${OUTSIDE}; it is ${outside} once an area of a client or of the public is ready, and false before.`)
  out.set(`${G}/screens.ts`, `import type { ScreenManifest } from '@/platform/shell/manifest'\n${manifests.map(({ file }, i) => `import s${i} from '${alias(file)}'\n`).join('')}\n/** Written by gen.mjs from the screen.ts beside every screen, in the order of their ids. Never edited by hand. */\nexport const SCREENS: readonly ScreenManifest[] = [${manifests.map((_, i) => `s${i}`).join(', ')}]\n`)

  // Sheets, peeks and commands: the name of the file is the key.
  const named = (end) => { const rows = all.filter((f) => f.endsWith(end)).map((f) => [path.posix.basename(f).slice(0, -end.length), f]).sort(); for (const k of twice(rows.map(([k]) => k))) problems.push(`Two files are named ${k}${end}: ${rows.filter(([x]) => x === k).map(([, f]) => f).join(', ')}. The name is the key.`); return rows }
  out.set(`${G}/sheets.ts`, lazy('SHEETS', 'sheets', 'Written by gen.mjs from every *.sheet.tsx: the file\'s name is its key.', named('.sheet.tsx')))
  out.set(`${G}/peeks.ts`, lazy('PEEKS', 'peeks', 'Written by gen.mjs from every *.peek.tsx: the file\'s name is the kind it shows.', named('.peek.tsx')))
  out.set(`${G}/commands.ts`, lazy('COMMANDS', 'commands', 'Written by gen.mjs from every *.commands.ts: the file\'s name is the kind it stands at.', named('.commands.ts')))

  // The (i) texts: all of them for the team, and those of a client's layers for a client's root.
  const why = {}, whyBrand = {}
  for (const file of all.filter((f) => f.endsWith('.why.json'))) {
    for (const [key, v] of Object.entries(JSON.parse(text(path.join(root, file))))) {
      if (Object.hasOwn(why, key)) problems.push(`${file}: the key "${key}" is written twice.`)
      if (typeof v?.text !== 'string' || typeof v?.guide !== 'string') problems.push(`${file}: "${key}" needs a text and a guide.`)
      else if (v.text.split(/[.?!](?:\s|$)/).filter(Boolean).length > 3) problems.push(`${file}: "${key}" is longer than three sentences.`)
      why[key] = v
      if (/^src\/platform\/(?:shared|brand|brand-screens|public-screens)\//.test(file)) whyBrand[key] = v
    }
  }
  const json = (o) => (Object.keys(o).length === 0 ? '{}\n' : `${JSON.stringify(Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))), null, 2)}\n`)
  out.set(`${G}/why.json`, json(why)); out.set(`${G}/why.brand.json`, json(whyBrand))

  // State maps by their entity, loaded when a state is first drawn by its name.
  const maps = all.filter((f) => /^src\/platform\/state\/maps\/[a-z_]+\.map\.ts$/.test(f)).map((f) => [path.posix.basename(f, '.map.ts'), f])
  for (const [entity, f] of maps) if (!new RegExp(`export const ${camel(entity)}\\b`).test(text(path.join(root, f)))) problems.push(`${f}: exports no "${camel(entity)}".`)
  out.set(`${G}/maps.ts`, `import type { StateMap } from '@/platform/state/define'\n\n/** Written by gen.mjs from state/maps: every map by its entity, loaded when a state is first drawn by its name. Never edited by hand. */\nexport const MAPS: Readonly<Record<string, () => Promise<StateMap>>> = {\n${maps.map(([e, f]) => `  ${e}: () => import('${alias(f)}').then((m) => m.${camel(e)}),`).join('\n')}\n}\n`)

  // Story files: the Kit's list, with who uses each module, and one frame per owner.
  const used = new Map()
  for (const f of all.filter((x) => /\.(?:tsx?|mts)$/.test(x) && !x.endsWith('.stories.tsx') && !x.endsWith('.test.mts') && !x.startsWith(`${G}/`))) {
    for (const i of importsOf(root, f)) {
      const to = resolve(root, f, i.spec)
      if (to === null || !to.startsWith(`${P}/`)) continue
      const target = folderOf(to), by = folderOf(f)
      if (target !== by && !by.startsWith(`${target}/`)) used.set(target, (used.get(target) ?? new Set()).add(by))
    }
  }
  const stories = [], owners = new Map()
  for (const file of all.filter((f) => f.endsWith('.stories.tsx'))) {
    const folder = folderOf(file)
    if (folder === 'kit/probe') continue
    const s = storyFile(root, file), line = catalogue.modules[folder]
    if (s === null) { problems.push(`${file}: exports no story file by default.`); continue }
    const owner = line?.owner ?? (/^(?:screens|brand-screens|public-screens)\//.test(folder) ? `area-${folder.split('/')[1]}` : null)
    if (owner === null) { problems.push(`${file}: its folder has no line in src/platform/kit/catalogue.json.`); continue }
    stories.push({ id: folder, layer: s.layer, file, owner, wave: line?.wave ?? 'W6', covers: s.covers, stories: s.stories, waived: s.waived, density: s.density, surfaces: s.surfaces, usedBy: [...(used.get(folder) ?? [])].sort() })
    owners.set(owner, [...(owners.get(owner) ?? []), [folder, file]])
  }
  out.set(`${G}/stories.json`, `[\n${stories.map((s) => `  ${JSON.stringify(s)}`).join(',\n')}\n]\n`)
  for (const [owner, rows] of owners) {
    out.set(`${G}/frames/${owner}.ts`, `import type { Stories } from '@/platform/kit/define'\n\n/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */\nexport const STORIES: Stories = {\n${rows.map(([folder, f]) => `  '${folder}': () => import('${alias(f)}'),`).join('\n')}\n}\n`)
    out.set(`${FRAMES}/${owner}/[...id]/page.tsx`, `'use client'\nimport dynamic from 'next/dynamic'\nimport { notFound } from 'next/navigation'\n\n/** Written by gen.mjs. The Kit's frame of one owner: one route each, so a file that does not compile takes one frame down and not the Kit.\n *  It answers only in a build that asked for the Kit. Never edited by hand. */\nconst Kit = process.env.NEXT_PUBLIC_PLATFORM_KIT === '1'\n  ? dynamic(async () => {\n    const [{ KitRoute }, { STORIES }] = await Promise.all([import('@/platform/kit/stage/route'), import('@/platform/generated/frames/${owner}')])\n    return function Frame() { return <KitRoute stories={STORIES} /> }\n  }, { ssr: false })\n  : null\nexport default function Page() {\n  if (Kit === null) notFound()\n  return <Kit />\n}\n`)
  }
  // What is on disk and no source asks for any more.
  const stale = [...walk(root, [`${G}/frames`]), ...walk(root, [FRAMES])].filter((f) => !out.has(f))
  return { out, problems, stale }
}

if (started(import.meta)) {
  const root = process.cwd(), check = process.argv.includes('--check'), { out, problems, stale } = await gen({ root })
  let behind = 0
  for (const [file, body] of out) {
    const at = path.join(root, file), now = fs.existsSync(at) ? text(at) : null
    if (now === body) continue
    behind++
    if (check) problems.push(`${file} is behind its sources. Run node scripts/platform/gen.mjs and commit what it writes.`)
    else { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, body) }
  }
  for (const f of stale) { if (check) problems.push(`${f} is generated and nothing asks for it any more. Run node scripts/platform/gen.mjs.`); else fs.rmSync(path.join(root, f)) }
  for (const p of problems) console.log(p)
  console.log(problems.length ? `registries: ${problems.length} to fix` : `registries: ok (${out.size} files${check ? ', none behind' : `, ${behind} written`})`)
  process.exit(problems.length ? 1 : 0)
}
