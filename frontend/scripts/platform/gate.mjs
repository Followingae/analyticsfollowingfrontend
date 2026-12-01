/* The gate. Run from the folder that holds src, with Node 24; local paths come from the environment (source workbench/fe_env.sh).
   node scripts/platform/gate.mjs --only <folder> [<folder>...]        a builder, in its own copy, before every hand-off: no build, no server, no port
   node scripts/platform/gate.mjs --fast --wave Wn                     the integrator at every merge: no browser
   node scripts/platform/gate.mjs --full --wave Wn                     the integrator at the end of a wave
   node scripts/platform/gate.mjs --baseline <folder> [<folder>...]    the integrator, after looking: accepts their pictures
   node scripts/platform/gate.mjs --look <folder> [--story <name>]     a builder, to see its work: pictures light, dark, compact, phone and on its surfaces, in a folder outside the repository
   A step prints ok, or the file, the line, the rule and the fix. --wave says how far the programme is, so nothing fails for work that was not due. */
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { OURS, OUR_FILES, posix, text, walk } from './ours.mjs'

const root = process.cwd(), argv = process.argv.slice(2), node = process.execPath
const flag = (name) => argv.includes(name), valueOf = (name) => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1] ?? null }
const mode = ['--only', '--fast', '--full', '--baseline', '--look'].find(flag)
const wave = Number(/^W(\d)/.exec(valueOf('--wave') ?? '')?.[1] ?? NaN)
const given = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--wave' && argv[i - 1] !== '--story')
const HUSH = '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON'
const tool = (rel) => [path.join(root, 'node_modules', rel), path.join(root, '../node_modules', rel)].find((f) => fs.existsSync(f)) ?? path.join(root, '../node_modules', rel)
const copy = path.basename(path.dirname(root)), temp = (name) => path.join(os.tmpdir(), `fp-${name}-${copy}-${process.pid}`)
const results = []

function usage(why) {
  console.log(`${why}\n  node scripts/platform/gate.mjs --only <folder> [<folder>...]\n  node scripts/platform/gate.mjs --look <folder> [--story <name>]\n  node scripts/platform/gate.mjs --fast --wave W0\n  node scripts/platform/gate.mjs --full --wave W0\n  node scripts/platform/gate.mjs --baseline <folder> [<folder>...]`)
  process.exit(2)
}
/** A folder as it was named, from the folder that holds src: "core/data/figure" is src/platform/core/data/figure. */
function folderOf(name) {
  const plain = posix(name).replace(/\/$/, ''), tries = [plain, `src/platform/${plain}`]
  const hit = tries.find((t) => fs.existsSync(path.join(root, t)))
  if (!hit) usage(`"${name}" is no folder here.`)
  return hit
}
function run(args, env = {}) {
  const r = spawnSync(node, args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env }, maxBuffer: 512 * 1024 * 1024 })
  return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}` }
}
const tail = (out, n = 60) => out.replace(/\x1b\[[0-9;]*m/g, '').split('\n').filter((l) => l.trim() !== '').slice(-n).join('\n')
/** Runs one step and says how it went. A step answers { ok, say }: say is printed when it is not ok, its last line always. */
async function step(name, f) {
  const from = Date.now()
  let r
  try { r = await f() } catch (e) { r = { ok: false, say: e instanceof Error ? e.message : String(e) } }
  const seconds = ((Date.now() - from) / 1000).toFixed(1)
  if (r.skip) { console.log(`${name}: nothing to do (${r.skip})`); return }
  if (!r.ok) console.log(r.say)
  console.log(`${name}: ${r.ok ? 'ok' : 'RED'} (${seconds} s)${r.ok && r.note ? ` ${r.note}` : ''}`)
  results.push({ name, ok: r.ok, seconds: Number(seconds) })
}
const lastLine = (out) => tail(out, 1)
const plain = (args, env) => () => { const r = run(args, env); return { ok: r.ok, say: tail(r.out), note: lastLine(r.out).replace(/^[\w -]+: ok ?/, '') } }

function lint(folders) {
  const r = run([tool('eslint/bin/eslint.js'), '--no-config-lookup', '-c', 'eslint.platform.config.mjs', '--no-inline-config', '--max-warnings', '0', '--no-error-on-unmatched-pattern', '-f', 'json', ...folders])
  let files
  try { files = JSON.parse(r.out.slice(r.out.indexOf('['))) } catch { return { ok: false, say: tail(r.out) } }
  const lines = files.flatMap((f) => f.messages.map((m) => `${posix(path.relative(root, f.filePath))}:${m.line}:${m.column} ${m.ruleId ?? 'syntax'} ${m.message}`))
  return { ok: r.ok && lines.length === 0, say: lines.slice(0, 80).join('\n') + (lines.length > 80 ? `\nand ${lines.length - 80} more` : ''), note: `(${files.length} files)` }
}
/** The unit tests of the given folders: those inside them, and those of tests/platform/unit that are named after their layer or after a file in them. */
function unitFiles(folders) {
  const all = walk(root, ['tests/platform/unit'], (f) => f.endsWith('.test.mts'))
  const inside = walk(root, folders, (f) => f.endsWith('.test.mts'))
  const bare = (f) => path.posix.basename(f).replace(/\.(?:tsx?|json)$/, '').replace(/\.(?:pure|map|types)$/, '')
  // A test is named after its layer or after one file of it: lib/format.pure.ts is held by format.test.mts, switches/areas by rules.test.mts.
  const layers = [...new Set(folders.flatMap((d) => (/^src\/platform\/([^/]+)/.exec(d) ?? []).slice(1)))]
  const names = new Set([...layers, ...folders.flatMap((d) => walk(root, [d], (f) => /\.(?:tsx?|json)$/.test(f)).map(bare)), ...layers.flatMap((l) => fs.readdirSync(path.join(root, 'src/platform', l)).filter((f) => /\.tsx?$/.test(f)).map(bare))])
  return [...new Set([...inside, ...all.filter((f) => names.has(path.posix.basename(f, '.test.mts')))])]
}
function unit(files) {
  if (files.length === 0) return { skip: 'no unit test for these folders' }
  const r = run([HUSH, '--import', './scripts/platform/ts-hooks.mjs', '--test', ...files])
  const count = /^. tests (\d+)/m.exec(r.out.replace(/\x1b\[[0-9;]*m/g, ''))?.[1] ?? '?'
  return { ok: r.ok, say: tail(r.out.split('\n').filter((l) => /not ok|Error|expected|actual|^. (?:tests|pass|fail) |^\S+ .*\(\d[\d.]*ms\)$/.test(l) && !/^\s/.test(l)).join('\n'), 80), note: `(${count} tests in ${files.length} files)` }
}
/** Story folders under src/platform, as stage.mjs takes them. */
const storyFolders = (folders) => [...new Set(walk(root, folders, (f) => f.endsWith('.stories.tsx') && f.startsWith('src/platform/') && !f.startsWith('src/platform/kit/probe/')).map((f) => path.posix.dirname(f).slice('src/platform/'.length)))]
function stage(out, folders) { const r = run(['scripts/platform/stage.mjs', out, ...folders]); return { ok: r.ok, say: tail(r.out), note: lastLine(r.out).replace(/^stage: /, '') } }
const drop = (dir) => { if (fs.existsSync(path.join(dir, 'ids.json'))) fs.rmSync(dir, { recursive: true, force: true }) }
function browser(projects, env = {}, more = []) {
  const r = run([tool('@playwright/test/cli.js'), 'test', '-c', 'playwright.platform.config.ts', ...projects.flatMap((p) => ['--project', p]), ...more], env)
  const clean = r.out.replace(/\x1b\[[0-9;]*m/g, '')
  return { ok: r.ok, say: tail(clean, 120), note: `(${/(\d+) passed/.exec(clean)?.[0] ?? 'nothing ran'}${/(\d+) skipped/.test(clean) ? `, ${/(\d+) skipped/.exec(clean)[0]}` : ''})` }
}
async function staged(folders, projects, more = []) {
  const stories = storyFolders(folders)
  if (stories.length === 0) { for (const p of ['stage', ...projects]) await step(p, () => ({ skip: 'no story file in these folders' })); return }
  const out = temp('stage')
  await step('stage', () => stage(out, stories))
  if (results.at(-1)?.ok) for (const p of projects) await step(p, () => browser([p], { FP_STAGE: out }, more))
  if (!flag('--keep')) drop(out)
}
async function act() {
  const out = temp('probe'), made = stage(out, ['kit/probe'])
  if (!made.ok) return made
  const r = run(['tests/platform/act.mjs', out])
  if (!flag('--keep')) drop(out)
  return { ok: r.ok && /act ok/.test(r.out), say: tail(r.out), note: `(${r.out.split('\n').filter(Boolean).length - 1} rules pressed)` }
}
const next = (args, env) => spawnSync(node, [tool('next/dist/bin/next'), ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, CI: '1', NEXT_TELEMETRY_DISABLED: '1', ...env }, maxBuffer: 512 * 1024 * 1024 })
function build(master) {
  const env = { NEXT_PUBLIC_PLATFORM: master ? '1' : '' }
  if (!master) delete process.env.NEXT_PUBLIC_PLATFORM
  let r = next(['build'], master ? env : {}), again = false
  // Today's code fetches a font from the network while it builds. When that one request fails, the build is tried once more and says so.
  if (r.status !== 0 && /next\/font/.test(`${r.stdout}${r.stderr}`)) { again = true; r = next(['build'], master ? env : {}) }
  return { ok: r.status === 0, say: tail(`${r.stdout}${r.stderr}`, 40), note: again ? '(at the second try: a font of today could not be fetched at the first)' : '' }
}
/** Starts the build that stands in .next on FP_PORT, runs what is given against it, and stops it again with everything it started. */
async function served(master, f) {
  const port = process.env.FP_PORT ?? '3922', env = { ...process.env, CI: '1', NEXT_TELEMETRY_DISABLED: '1' }
  if (master) env.NEXT_PUBLIC_PLATFORM = '1'; else delete env.NEXT_PUBLIC_PLATFORM
  const server = spawn(node, [tool('next/dist/bin/next'), 'start', '-p', port], { cwd: root, env, stdio: 'ignore' })
  const stop = () => { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' }); else server.kill() }
  try {
    let up = false
    for (let i = 0; i < 120 && !up; i++) { await new Promise((r) => setTimeout(r, 500)); try { up = (await fetch(`http://localhost:${port}/login`, { redirect: 'manual' })).status < 500 } catch { up = false } }
    if (!up) { results.push({ name: 'start', ok: false, seconds: 60 }); console.log(`start: RED, nothing answered on port ${port}`); return }
    await f(master ? { NEXT_PUBLIC_PLATFORM: '1' } : { NEXT_PUBLIC_PLATFORM: '' })
  } finally { stop() }
}

if (!mode) usage('Say what to run.')
if ((mode === '--fast' || mode === '--full') && Number.isNaN(wave)) usage('Say how far the programme is: --wave W0 to W7.')
if ((mode === '--only' || mode === '--baseline' || mode === '--look') && given.length === 0) usage('Name the folders.')
const W = `W${wave}`

if (mode === '--only') {
  const folders = given.map(folderOf)
  await step('types', plain(['scripts/platform/typecheck.mjs', ...folders]))
  await step('lint', () => lint(folders))
  await step('unit', () => unit(unitFiles(folders)))
  // What a builder can get wrong alone and would hear of only at the merge: a module without stories, an id that is not its folder, covers that are not its line, a page without an address.
  await step('own', plain([HUSH, 'scripts/platform/coverage.mjs', '--own', ...folders]))
  await staged(folders, ['kit', 'a11y', 'keyboard'])
} else if (mode === '--look') {
  // Not a check: the pictures and what each page read and said are printed for the builder to look at.
  const r = run(['scripts/platform/look.mjs', ...given.map(folderOf), ...(valueOf('--story') ? ['--story', valueOf('--story')] : [])])
  console.log(tail(r.out, 400))
  process.exit(r.ok ? 0 : 1)
} else if (mode === '--baseline') {
  await staged(given.map(folderOf), ['snapshots'], ['--update-snapshots'])
} else {
  const ours = [...OURS.filter((d) => d !== 'public/platform'), ...OUR_FILES.filter((f) => /\.(?:mjs|ts)$/.test(f))]
  await step('types', plain(['scripts/platform/typecheck.mjs']))
  await step('lint', () => lint(ours))
  await step('unit', () => unit(walk(root, OURS, (f) => f.endsWith('.test.mts'))))
  await step('registries', plain([HUSH, 'scripts/platform/gen.mjs', '--check']))
  await step('coverage', plain([HUSH, 'scripts/platform/coverage.mjs', '--wave', W]))
  await step('today untouched', plain(['scripts/platform/frozen.mjs']))
  await step('stylesheet only grows', plain(['scripts/platform/css-additive.mjs']))
  await step('contrast', plain(['scripts/platform/contrast.mjs']))
  await step('graph', plain(['scripts/platform/graph.mjs']))
  if (mode === '--full') {
    const catalogue = JSON.parse(text(path.join(root, 'src/platform/kit/catalogue.json')))
    const due = Object.entries(catalogue.modules).filter(([, m]) => Number(m.wave.slice(1)) <= wave).map(([f]) => `src/platform/${f}`).filter((f) => fs.existsSync(path.join(root, f)))
    await staged(due, ['kit', 'a11y', ...(wave >= 2 ? ['keyboard', 'snapshots'] : ['keyboard'])])
    await step('act', act)
    await step('old errors', plain(['scripts/platform/old-errors.mjs']))
    for (const master of [false, true]) {
      const label = master ? 'master on' : 'master unset'
      await step(`build, ${label}`, () => build(master))
      if (!results.at(-1)?.ok) continue
      // From wave 0 on: what today's pages weigh against the tag's build, and the global stylesheet. Pages of ours can fail only once their area is ready.
      await step(`budgets, ${label}`, plain([HUSH, 'scripts/platform/budgets.mjs']))
      await served(master, async (env) => {
        await step(`routes, ${label}`, () => browser(['routes'], env))
        await step(`leak pictures, ${label}`, () => browser(['leaks'], env))
        if (!master) return
        if (wave >= 6) { await step('leaks', plain([HUSH, 'scripts/platform/leaks.mjs'])); await step('behaviour and contract', () => browser(['behaviour', 'contract'], env)) }
        if (wave >= 7) await step('speed', () => browser(['speed'], env, ['--workers', '1']))
      })
    }
    fs.writeFileSync(path.join(root, 'src/platform/kit/gate.json'), `${JSON.stringify({ wave: W, green: results.every((r) => r.ok), steps: results.map((r) => ({ name: r.name, ok: r.ok })) }, null, 2)}\n`)
  }
}
const red = results.filter((r) => !r.ok)
console.log(`gate: ${red.length ? `red (${red.map((r) => r.name).join(', ')})` : `green (${results.map((r) => r.name).join(' ')})`}`)
process.exit(red.length ? 1 : 0)
