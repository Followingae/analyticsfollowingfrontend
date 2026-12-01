/* Today's code is untouched. Compares the working tree with the tag by reading git: new files only in our folders, no file of today removed,
   renamed or changed, except the lines named below, each exactly once, at its place. Lines are compared without the white space at their ends,
   so a file keeps the line ends it has. New files of ours keep LF: what git holds is read, never what a checkout made of it.
   node scripts/platform/frozen.mjs            (from the folder that holds src) */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { isOurs, started } from './ours.mjs'

export const TAG = 'now-2026-11-30'
const SYNC = 'import { SwitchSync } from "@/platform/switches/switch-sync"', MOUNT = '<SwitchSync />'
const imports = (c) => /^import\b/.test(c.before) || /^import\b/.test(c.after)
/** file: the lines that may be added to it, each once, and where. before and after are the nearest lines of the tag around it, trimmed.
 *  The integrator adds here, and nowhere else: the lines of the brand slots when their phase starts, and the lines of pricing by margin with its commit. */
export const ALLOWED = {
  'src/app/globals.css': [{ line: '@import "../platform/foundations/theme.css";', where: 'directly after the ui2 import', at: (c) => /^@import .*ui2/.test(c.before) }],
  'next.config.ts': [
    { line: 'import { AREAS } from "./src/platform/switches/areas";', where: 'after the first import', at: (c) => c.first === 1 },
    { line: 'import { built as platformBuilt, redirects as platformRedirects, rewrites as platformRewrites } from "./src/platform/switches/rules";', where: 'after the first import', at: (c) => c.first === 1 },
    { line: 'beforeFiles: platformRewrites(AREAS),', where: 'the first key of the object rewrites returns', at: (c) => c.before === 'return {' },
    { line: '...platformRedirects(AREAS),', where: 'the first entry of the array redirects returns', at: (c) => c.before === 'return [' },
    { line: 'nextConfig.env = { ...nextConfig.env, ...platformBuilt() };', where: 'directly before the default export', at: (c) => c.after.startsWith('export default') },
  ],
  'src/app/work/layout.tsx': [{ line: SYNC, where: 'among the imports', at: imports }, { line: MOUNT, where: 'after DocumentTitle', at: (c) => c.before.includes('<DocumentTitle') }],
  'src/app/superadmin/layout.tsx': [{ line: SYNC, where: 'among the imports', at: imports }, { line: MOUNT, where: 'after DocumentTitle', at: (c) => c.before.includes('<DocumentTitle') }],
  'src/app/ops/layout.tsx': [{ line: SYNC, where: 'among the imports', at: imports }, { line: MOUNT, where: 'inside OperationsProvider, before the children', at: (c) => c.before.includes('<OperationsProvider') && c.after.includes('{children}') }],
  'src/app/staff/layout.tsx': [{ line: SYNC, where: 'among the imports', at: imports }, { line: MOUNT, where: 'before StaffShell', at: (c) => c.after.includes('<StaffShell') }],
}
const lines = (s) => s.split('\n').map((l) => l.replace(/\s+$/, ''))

/** Holds one changed file of today against its form in the tag. Every line of the tag is still there, in order; what was added is on the list. */
export function changed(file, was, now, allowed = ALLOWED[file] ?? []) {
  const old = lines(was), cur = lines(now), added = [], problems = []
  let j = 0
  cur.forEach((l, i) => { if (j < old.length && l === old[j]) j++; else added.push({ text: l.trim(), before: (old[j - 1] ?? '').trim(), after: (old[j] ?? '').trim(), first: old.slice(0, j).filter((x) => /^import\b/.test(x)).length, line: i + 1 }) })
  if (j < old.length) problems.push(`${file}: line ${j + 1} of the tag was removed or changed ("${old[j].trim().slice(0, 80)}"). Put it back as it was.`)
  for (const a of added) {
    const rule = allowed.find((r) => r.line === a.text)
    if (!rule) problems.push(`${file}:${a.line}: added "${a.text.slice(0, 90)}". A file of today takes only the lines listed in scripts/platform/frozen.mjs.`)
    else if (!rule.at(a)) problems.push(`${file}:${a.line}: "${a.text.slice(0, 60)}" stands at the wrong place. It goes ${rule.where}.`)
  }
  for (const r of allowed) { const n = added.filter((a) => a.text === r.line).length; if (n > 1) problems.push(`${file}: "${r.line.slice(0, 60)}" is there ${n} times. Once.`) }
  return problems
}

export function frozen({ root }) {
  const git = (...args) => execFileSync('git', ['-c', 'core.quotepath=false', ...args], { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
  const top = git('rev-parse', '--show-toplevel').trim(), prefix = path.relative(top, root).split(path.sep).join('/')
  const here = (p) => (prefix === '' ? p : p.startsWith(`${prefix}/`) ? p.slice(prefix.length + 1) : null)
  const problems = [], added = []
  let seen = 0
  for (const row of git('diff', '--name-status', '--no-renames', TAG).split('\n').filter(Boolean)) {
    const [status, full] = row.split('\t'), file = here(full)
    seen++
    if (file === null) { problems.push(`${full}: ${status === 'A' ? 'added' : 'changed'} outside the application folder. Nothing there changes.`); continue }
    if (status === 'A') { if (isOurs(file)) added.push(file); else problems.push(`${file}: a new file outside the folders of the platform. New code lives in src/platform, src/app/platform, scripts/platform, tests/platform, public/platform.`); continue }
    if (status === 'D') { problems.push(`${file}: a file of today was deleted. Nothing is deleted before what replaces it is accepted.`); continue }
    if (isOurs(file)) continue
    problems.push(...changed(file, git('show', `${TAG}:${full}`), fs.readFileSync(path.join(root, file), 'utf8')))
  }
  for (const full of git('ls-files', '--others', '--exclude-standard', '--full-name', '--', top).split('\n').filter(Boolean)) {
    const file = here(full)
    seen++
    if (file !== null && isOurs(file)) { if (/\.(?:ts|tsx|mts|mjs|cjs|css|json|md|webmanifest|js)$/.test(file) && fs.readFileSync(path.join(root, file), 'utf8').includes('\r')) problems.push(`${file}: a new file with CR line ends. New files keep LF.`); continue }
    problems.push(`${full}: a new file outside the folders of the platform.`)
  }
  // What git holds of our files, not what a checkout with its own line ends made of them.
  // The whole application folder is asked for and the new files are picked from the answer: a command line cannot carry a thousand paths.
  const ours = new Set(added), eol = added.length ? git('ls-files', '--eol', '--full-name', '--', '.').split('\n').filter(Boolean) : []
  for (const row of eol) {
    const m = /^i\/(\S+)\s+w\/\S+\s+attr\/\S*\s*\t(.+)$/.exec(row), file = m ? here(m[2]) : null
    if (m && file !== null && ours.has(file) && (m[1] === 'crlf' || m[1] === 'mixed')) problems.push(`${file}: held with CR line ends. New files keep LF.`)
  }
  return { problems, seen }
}

if (started(import.meta)) {
  const r = frozen({ root: process.cwd() })
  for (const p of r.problems) console.log(p)
  console.log(r.problems.length ? `frozen: ${r.problems.length} to fix` : `frozen: ok (${r.seen} paths differ from ${TAG}, all of them ours or a listed line)`)
  process.exit(r.problems.length ? 1 : 0)
}
