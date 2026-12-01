/* The type check of new code only. A program over our files with the options of tsconfig.platform.json; today's files are followed and counted, never printed.
   node scripts/platform/typecheck.mjs [folder or file ...]   (from the folder that holds src; without folders, all of ours) */
import path from 'node:path'
import { createRequire } from 'node:module'
import { OURS, isOurs, posix } from './ours.mjs'

export function typecheck({ root, folders = [] }) {
  const ts = createRequire(path.join(root, 'package.json'))('typescript')
  const at = path.join(root, 'tsconfig.platform.json'), read = ts.readConfigFile(at, ts.sys.readFile)
  if (read.error) return { lines: [ts.flattenDiagnosticMessageText(read.error.messageText, '\n')], old: 0, files: 0 }
  const config = ts.parseJsonConfigFileContent(read.config, ts.sys, root)
  const rel = (f) => posix(path.relative(root, f))
  const wanted = folders.map((f) => posix(path.relative(root, path.resolve(root, f))).replace(/\/$/, ''))
  const inside = (f) => wanted.length === 0 || wanted.some((w) => f === w || f.startsWith(`${w}/`))
  // Declarations are always roots: the program of one folder needs them as the whole one does.
  const roots = config.fileNames.filter((f) => f.endsWith('.d.ts') || inside(rel(f)))
  const program = ts.createProgram({ rootNames: roots, options: config.options })
  const lines = []
  let old = 0
  for (const d of ts.getPreEmitDiagnostics(program)) {
    const text = ts.flattenDiagnosticMessageText(d.messageText, '\n')
    if (!d.file) { lines.push(`tsconfig.platform.json: TS${d.code} ${text}`); continue }
    const file = rel(d.file.fileName)
    if (!isOurs(file)) { old++; continue }
    if (!inside(file)) continue
    const { line, character } = d.file.getLineAndCharacterOfPosition(d.start ?? 0)
    lines.push(`${file}:${line + 1}:${character + 1} TS${d.code} ${text}`)
  }
  return { lines, old, files: roots.filter((f) => !f.endsWith('.d.ts')).length }
}

if (process.argv[1] && posix(path.resolve(process.argv[1])) === posix(import.meta.filename)) {
  const from = Date.now(), { lines, old, files } = typecheck({ root: process.cwd(), folders: process.argv.slice(2) })
  for (const l of lines) console.log(l)
  if (files === 0) { console.log(`types: no file of ours in what was named. Ours: ${OURS.join(' ')}`); process.exit(1) }
  console.log(lines.length ? `types: ${lines.length} to fix. Read the first one, the rest often follow from it.` : `types: ok (${files} files, ${old} in today's files not printed, ${((Date.now() - from) / 1000).toFixed(1)} s)`)
  process.exit(lines.length ? 1 : 0)
}
