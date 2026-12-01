/* Where new code lives, and nothing else: the one list every script of the gate reads. Paths are relative to the folder that holds src. */
import fs from 'node:fs'
import path from 'node:path'

export const posix = (p) => p.split(path.sep).join('/')
/** Folders of ours. */
export const OURS = ['src/platform', 'src/app/platform', 'scripts/platform', 'tests/platform', 'public/platform']
/** Single files of ours. */
export const OUR_FILES = ['tsconfig.platform.json', 'eslint.platform.config.mjs', 'playwright.platform.config.ts', 'public/sw-platform.js']
export const isOurs = (file) => OUR_FILES.includes(file) || OURS.some((d) => file === d || file.startsWith(`${d}/`))
/** Code of ours that is type checked and linted. */
export const CODE = /\.(?:ts|tsx|mts|mjs|cjs)$/
/** Every file under the given folders, as posix paths relative to root. A folder that is not there has none. */
export function walk(root, folders, keep = () => true) {
  const out = []
  for (const d of folders) {
    const at = path.join(root, d)
    const s = fs.statSync(at, { throwIfNoEntry: false })
    if (!s) continue
    if (s.isFile()) { if (keep(posix(d))) out.push(posix(d)); continue }
    for (const f of fs.readdirSync(at, { recursive: true, withFileTypes: true })) {
      if (!f.isFile()) continue
      const rel = posix(path.relative(root, path.join(f.parentPath, f.name)))
      if (!rel.includes('/node_modules/') && keep(rel)) out.push(rel)
    }
  }
  return out.sort()
}
/** The layer of a file of src/platform, as 1.2 names it: the first folder, or the two that decide (api/brand, shell/console-root). */
export function layerOf(file) {
  const m = /^src\/platform\/([^/]+)(?:\/([^/]+))?/.exec(file)
  if (!m) return file.startsWith('src/app/platform/') ? 'app' : null
  return m[1]
}
/** Reads a text file with LF line ends, whatever the checkout made of it. */
export const text = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
/** Runs main() only when the file is the script that was started. */
export const started = (meta) => Boolean(process.argv[1]) && posix(path.resolve(process.argv[1])) === posix(meta.filename)
