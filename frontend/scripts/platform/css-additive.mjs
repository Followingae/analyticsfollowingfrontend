/* The stylesheet only grows. Compiles src/app/globals.css of the tag (FP_BASELINE, an export of it) and of the working tree, each in a process of its
   own, with the same Tailwind, and compares them as lists of declarations in order. It fails when a declaration of the tag is gone or out of order,
   when a value added on :root or :host is anything but a var(--fp-*), or when an added class also occurs in a file of today.
   node scripts/platform/css-additive.mjs            (from the folder that holds src)
   node scripts/platform/css-additive.mjs --flat <app folder> <packages folder>     one side, as JSON on stdout: what the two processes run */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { isOurs, posix, started, text, walk } from './ours.mjs'

const SHEET = 'src/app/globals.css'
/** One sheet as declarations in order: at-rule path, selector, property, value, important. Packages are read from the working tree, because an export of the tag has none. */
async function flat(app, packages) {
  const near = createRequire(path.join(packages, 'package.json')), far = createRequire(path.join(packages, '../package.json'))
  const postcss = near('postcss'), sheet = path.join(app, SHEET)
  // A package import is named by the file it means, so both sides load the very same one wherever the sheet stands.
  const real = (name) => {
    const dir = [path.join(packages, 'node_modules', name), path.join(packages, '../node_modules', name)].find((d) => fs.existsSync(path.join(d, 'package.json')))
    if (!dir) return null
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')), main = typeof pkg.exports === 'string' ? pkg.exports : pkg.exports?.['.']
    return posix(path.join(dir, (typeof main === 'string' ? main : main?.style) ?? pkg.style ?? 'index.css'))
  }
  const source = text(sheet).replace(/@import\s+["']([a-z@][\w./@-]*)["']/g, (all, name) => (name.endsWith('.css') || real(name) === null ? all : `@import "${real(name)}"`))
  const { css } = await postcss([far('@tailwindcss/postcss')({ base: app, optimize: false })]).process(source, { from: sheet })
  const list = []
  postcss.parse(css).walkDecls((d) => {
    const at = []
    let sel = ''
    for (let p = d.parent; p && p.type !== 'root'; p = p.parent) { if (p.type === 'rule') sel = p.selector + (sel ? ` >> ${sel}` : ''); else at.unshift(`@${p.name} ${p.params}`) }
    list.push([at.join(' '), sel.replace(/\s+/g, ' '), d.prop, d.value.replace(/\s+/g, ' '), d.important ? '!' : ''].join(' | '))
  })
  return list
}
const side = (app, packages) => {
  const run = spawnSync(process.execPath, [import.meta.filename, '--flat', app, packages], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, cwd: app })
  if (run.status !== 0) throw new Error(`css-additive: ${app} did not compile\n${run.stderr.slice(0, 2000)}`)
  return JSON.parse(run.stdout)
}
const selectorOf = (line) => line.split(' | ')[1] ?? ''
const classesOf = (lines) => [...new Set(lines.flatMap((x) => [...selectorOf(x).matchAll(/\.((?:\\.|[\w-])+)/g)].map((m) => m[1].replaceAll('\\', ''))))]

export function compare(tag, ours, today) {
  const gone = [], added = []
  let j = 0
  for (const x of tag) {
    let k = j
    while (k < ours.length && ours[k] !== x) k++
    if (k === ours.length) { gone.push(x); continue }
    added.push(...ours.slice(j, k)); j = k + 1
  }
  added.push(...ours.slice(j))
  const problems = gone.map((x) => `a declaration of the tag is gone or out of order: ${x}`)
  for (const x of added) {
    const [, sel, prop, value] = x.split(' | ')
    if (/(?:^|[\s,>])(?::root|:host)(?![\w-])/.test(sel ?? '') && !/^var\(--fp-[\w-]+\)$/.test(value ?? '')) problems.push(`on ${sel}, ${prop} is ${value}: a value added on the root is a var(--fp-*) and nothing else`)
  }
  const fresh = classesOf(added).filter((c) => !classesOf(tag).includes(c))
  for (const c of fresh) { const hit = today(c); if (hit) problems.push(`the added class "${c}" also occurs in ${hit}: a class of today's code would gain a meaning. Rename the token.`) }
  return { problems, tag: tag.length, ours: ours.length, added: added.length, classes: fresh.length }
}
/** Finds a class as a whole word in today's files. Read once. */
function todayFinder(root) {
  const files = walk(root, ['src'], (f) => !isOurs(f) && /\.(?:tsx?|jsx?|mdx?|css|html)$/.test(f)).map((f) => [f, text(path.join(root, f))])
  return (cls) => {
    const re = new RegExp(`(?<![\\w:/.\\[\\]-])${cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w/.\\[\\]-])`)
    return files.find(([f, body]) => !f.endsWith('.css') && re.test(body))?.[0] ?? null
  }
}
export function cssAdditive({ root, baseline }) {
  if (!baseline) return { problems: ['FP_BASELINE is not set: the export of the tag the stylesheet is compared with (source workbench/fe_env.sh).'] }
  const base = [path.join(baseline, 'frontend'), baseline].find((d) => fs.existsSync(path.join(d, SHEET)))
  if (!base) return { problems: [`FP_BASELINE holds no ${SHEET}.`] }
  return compare(side(base, root), side(root, root), todayFinder(root))
}

if (started(import.meta)) {
  if (process.argv[2] === '--flat') process.stdout.write(JSON.stringify(await flat(path.resolve(process.argv[3]), path.resolve(process.argv[4]))))
  else {
    const r = cssAdditive({ root: process.cwd(), baseline: process.env.FP_BASELINE })
    for (const p of r.problems.slice(0, 40)) console.log(p)
    console.log(r.problems.length ? `css-additive: ${r.problems.length} to fix` : `css-additive: ok (${r.tag} declarations of the tag all there and in order, ${r.added} added, ${r.classes} new classes, none in today's code)`)
    process.exit(r.problems.length ? 1 : 0)
  }
}
