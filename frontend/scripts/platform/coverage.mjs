/* Coverage: every catalogue entry that is due is answered for by exactly one story file, every module that is due exists with its stories, nothing of
   a closed wave still draws the stub, every screen has its manifest, its stories and a template, and every page file is the two scaffolded lines.
   node scripts/platform/coverage.mjs --wave W2            (from the folder that holds src; the wave says how far the programme is)
   node scripts/platform/coverage.mjs --own <folder> [...]  a builder's own folders, held against the catalogue and the area files and nothing else:
                                                            what would otherwise be found only when the integrator merges */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import './ts-hooks.mjs'
import { started, text, walk } from './ours.mjs'
import { folderOf, importsOf, storyFile } from './read.mjs'

const P = 'src/platform'
const waveOf = (w) => { const m = /^W(\d)/.exec(String(w)); return m ? Number(m[1]) : NaN }
/** The layers whose every module has its types, a stub and its stories from W1 on, whoever builds it later. */
const STUBBED = /^(?:primitives|core|shared|domain|messaging|brand|templates)\//
const SCREEN = /^(?:screens|brand-screens|public-screens)\/[^/]+\/[^/]+$/
const PAGE = /^import \{ (\w+) \} from '@\/platform\/(?:screens|brand-screens|public-screens)\/[\w-]+\/[\w-]+(?:\/[\w-]+)?'\nexport default function Page\(\) \{ return <\1 \/> \}\n?$/
const same = (a, b) => a.length === b.length && [...a].sort().join(' ') === [...b].sort().join(' ')

export async function coverage({ root, wave }) {
  const n = waveOf(wave), problems = []
  if (Number.isNaN(n)) return { problems: [`"${wave}" is no wave. Write --wave W0 to W7.`], due: 0, files: 0 }
  const catalogue = JSON.parse(text(path.join(root, P, 'kit/catalogue.json')))
  const { REQUIRED } = await import(pathToFileURL(path.join(root, P, 'kit/define.ts')).href)
  const all = walk(root, [P]), files = all.filter((f) => f.endsWith('.stories.tsx') && folderOf(f) !== 'kit/probe')
  const told = new Map()
  for (const file of files) {
    const folder = folderOf(file), s = storyFile(root, file), line = catalogue.modules[folder]
    if (s === null) { problems.push(`${file}: exports no story file by default.`); continue }
    if (told.has(folder)) problems.push(`${folder} has two story files: ${told.get(folder).file} and ${file}.`)
    told.set(folder, { file, ...s })
    if (s.id !== folder) problems.push(`${file}: its id is "${s.id}" and its folder is "${folder}". The id is the folder.`)
    const layer = folder.startsWith('kit/') ? s.layer : folder.split('/')[0]
    if (s.layer !== layer) problems.push(`${file}: its layer is "${s.layer}" and it stands in ${layer}.`)
    if (!line && !SCREEN.test(folder) && !/^screens\/[^/]+\/[^/]+\/panels\//.test(folder)) problems.push(`${file}: its folder has no line in ${P}/kit/catalogue.json. A new module is added there by the integrator.`)
    if (!same(s.covers, line?.covers ?? [])) problems.push(`${file}: covers ${s.covers.join(' ') || 'nothing'}, its line says ${(line?.covers ?? []).join(' ') || 'nothing'}.`)
    for (const name of REQUIRED[s.layer] ?? []) if (!s.stories.includes(name) && !s.waived.includes(name)) problems.push(`${file}: the story "${name}" is neither told nor waived with a sentence.`)
  }
  // What is due at this wave, and what may no longer be a stub.
  let due = 0
  for (const [folder, m] of Object.entries(catalogue.modules)) {
    const own = waveOf(m.wave), exists = STUBBED.test(folder) ? Math.min(own, 1) : own
    if (exists > n) continue
    due++
    const dir = path.join(root, P, folder), name = folder.split('/').at(-1)
    if (!told.has(folder)) { problems.push(`${folder} (${m.owner}, ${m.wave}) has no story file${m.covers.length ? `: ${m.covers.join(' ')} is not covered` : ''}.`); continue }
    if (STUBBED.test(folder) || SCREEN.test(folder)) {
      if (!fs.existsSync(path.join(dir, 'index.ts'))) problems.push(`${folder} has no index.ts.`)
      if (STUBBED.test(folder) && !fs.existsSync(path.join(dir, `${name}.types.ts`))) problems.push(`${folder} has no ${name}.types.ts: the published contract comes first.`)
    }
    if (own <= n && folder !== 'core/feedback/stub') {
      const stub = all.filter((f) => f.startsWith(`${P}/${folder}/`) && /\.tsx?$/.test(f)).find((f) => importsOf(root, f).some((i) => i.spec === '@/platform/core/feedback/stub'))
      if (stub) problems.push(`${stub} still draws the stub, and ${m.wave} is closed.`)
    }
  }
  for (const [id, e] of Object.entries(catalogue.entries)) {
    const by = [...told.values()].filter((s) => s.covers.includes(id))
    if (by.length > 1) problems.push(`${id} (${e.name}) is covered twice: ${by.map((s) => s.file).join(', ')}.`)
  }
  // A module on disk that nobody listed.
  for (const f of all.filter((x) => x.endsWith('/index.ts'))) {
    const folder = folderOf(f)
    if (STUBBED.test(folder) && !catalogue.modules[folder] && folder.split('/').length === (folder.startsWith('primitives/') || folder.startsWith('templates/') ? 2 : 3)) problems.push(`${folder} is a module without a line in ${P}/kit/catalogue.json.`)
  }
  // Screens and their pages.
  for (const folder of new Set(all.map(folderOf).filter((d) => SCREEN.test(d)))) {
    const inside = all.filter((f) => f.startsWith(`${P}/${folder}/`))
    if (folder.startsWith('screens/') && !inside.includes(`${P}/${folder}/screen.ts`)) problems.push(`${folder} is a page and has no manifest (screen.ts).`)
    if (!told.has(folder)) problems.push(`${folder} is a page and has no story file.`)
    if (!inside.filter((f) => /\.tsx$/.test(f) && !f.endsWith('.stories.tsx')).some((f) => importsOf(root, f).some((i) => !i.typeOnly && /^@\/platform\/templates\/[\w-]+$/.test(i.spec) && i.spec !== '@/platform/templates/types'))) problems.push(`${folder} is a page and uses no template.`)
  }
  for (const f of walk(root, ['src/app/platform'], (x) => x.endsWith('/page.tsx') && !x.includes('/kit-frame/'))) if (!PAGE.test(text(path.join(root, f)))) problems.push(`${f}: a page file is the two scaffolded lines and nothing else (node scripts/platform/scaffold.mjs page).`)
  // An (i) that is asked for and that nobody wrote.
  const why = JSON.parse(text(path.join(root, P, 'generated/why.json')))
  for (const f of all.filter((x) => /\.tsx?$/.test(x) && !x.endsWith('.stories.tsx') && /^src\/platform\/(?:screens|brand-screens|public-screens|domain|messaging|shared|brand|templates)\//.test(x))) {
    for (const m of text(path.join(root, f)).matchAll(/\bwhy(?:=|:\s*)["']([\w.-]+)["']/g)) if (!Object.hasOwn(why, m[1])) problems.push(`${f}: asks for the (i) "${m[1]}", which nobody wrote. Write it in a *.why.json beside the screen and run gen.mjs.`)
  }
  return { problems, due, files: files.length }
}

const camel = (s) => s.replace(/[-_](\w)/g, (_, c) => c.toUpperCase())
/** A builder's own folders. Every module in them has its story file, the file's id is its folder, its covers are its line of the catalogue and every
 *  required story is told or waived; a screen has its manifest, the manifest's id is its folder and its page stands in an area file. Nothing outside
 *  the named folders is read but the catalogue, the list of required stories and the area files, so somebody else's unfinished work cannot fail it. */
export async function own({ root, folders }) {
  const problems = [], catalogue = JSON.parse(text(path.join(root, P, 'kit/catalogue.json')))
  const { REQUIRED } = await import(pathToFileURL(path.join(root, P, 'kit/define.ts')).href)
  const inside = folders.filter((f) => f.startsWith(`${P}/`)), all = walk(root, inside)
  const depth = (folder) => folder.split('/').length === (/^(?:primitives|templates)\//.test(folder) ? 2 : 3)
  const isModule = (folder) => Boolean(catalogue.modules[folder]) || SCREEN.test(folder) || (STUBBED.test(folder) && depth(folder))
  const modules = [...new Set([...inside.map((f) => f.slice(P.length + 1)), ...all.filter((f) => /\/index\.ts$|\.stories\.tsx$|\/screen\.ts$/.test(f)).map(folderOf)])].filter((d) => isModule(d) && d !== 'kit/probe').sort()
  let pages = null
  for (const folder of modules) {
    const line = catalogue.modules[folder], files = all.filter((f) => folderOf(f) === folder), stories = files.filter((f) => f.endsWith('.stories.tsx'))
    if (!line && !SCREEN.test(folder)) problems.push(`${folder} has no line in ${P}/kit/catalogue.json. A new module is added there by the integrator, before it is written.`)
    if (stories.length === 0) problems.push(`${folder} has no story file. Every module has one (${folder.split('/').at(-1)}.stories.tsx): without it the stage, the keyboard walk and axe never see it.`)
    for (const file of stories) {
      const s = storyFile(root, file)
      if (s === null) { problems.push(`${file}: exports no story file by default.`); continue }
      if (s.id !== folder) problems.push(`${file}: its id is "${s.id}" and its folder is "${folder}". The id is the folder.`)
      if (!same(s.covers, line?.covers ?? [])) problems.push(`${file}: covers ${s.covers.join(' ') || 'nothing'}, its line of the catalogue says ${(line?.covers ?? []).join(' ') || 'nothing'}.`)
      for (const name of REQUIRED[s.layer] ?? []) if (!s.stories.includes(name) && !s.waived.includes(name)) problems.push(`${file}: the story "${name}" is neither told nor waived with a sentence.`)
    }
    if (!folder.startsWith('screens/') || !SCREEN.test(folder)) continue
    const manifest = `${P}/${folder}/screen.ts`, [, area, screen] = folder.split('/')
    if (!files.includes(manifest)) { problems.push(`${folder} is a page and has no manifest (screen.ts).`); continue }
    const m = (await import(pathToFileURL(path.join(root, manifest)).href)).default
    if (!m || typeof m.id !== 'string') { problems.push(`${manifest}: exports no manifest by default.`); continue }
    if (m.id !== `${area}.${camel(screen)}`) problems.push(`${manifest}: the id is "${m.id}", its folder says "${area}.${camel(screen)}".`)
    pages ??= new Set((await import(pathToFileURL(path.join(root, P, 'switches/areas/index.ts')).href)).AREAS.filter((a) => a.root === 'console').flatMap((a) => a.screens.map(([, page]) => page)))
    if (!pages.has(m.page)) problems.push(`${manifest}: its page "${m.page}" has no address in any area file (${P}/switches/areas). The integrator adds an address; a screen never invents one.`)
  }
  return { problems, modules: modules.length }
}

if (started(import.meta) && process.argv.includes('--own')) {
  const r = await own({ root: process.cwd(), folders: process.argv.slice(process.argv.indexOf('--own') + 1).filter((a) => !a.startsWith('--')).map((f) => f.split(path.sep).join('/').replace(/\/$/, '')) })
  for (const p of r.problems.slice(0, 80)) console.log(p)
  console.log(r.problems.length ? `own: ${r.problems.length} to fix` : `own: ok (${r.modules} modules)`)
  process.exit(r.problems.length ? 1 : 0)
} else if (started(import.meta)) {
  const i = process.argv.indexOf('--wave'), wave = i < 0 ? '' : process.argv[i + 1] ?? ''
  const r = await coverage({ root: process.cwd(), wave })
  for (const p of r.problems.slice(0, 80)) console.log(p)
  if (r.problems.length > 80) console.log(`and ${r.problems.length - 80} more`)
  console.log(r.problems.length ? `coverage: ${r.problems.length} to fix` : `coverage: ok (${r.due} modules due at ${wave}, ${r.files} story files)`)
  process.exit(r.problems.length ? 1 : 0)
}
