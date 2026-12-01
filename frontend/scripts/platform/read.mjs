/* Reads our source without running it: what a file imports, where an import leads, and what a story file says about itself.
   The scripts of the gate share it, so they agree on what a file imports. */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { posix, text } from './ours.mjs'

let tsOf = null
const ts = (root) => (tsOf ??= createRequire(path.join(root, 'package.json'))('typescript'))
const parse = (root, file) => ts(root).createSourceFile(file, text(path.join(root, file)), 99, true, file.endsWith('x') ? 4 : 3)

/** Every import of a file: { spec, typeOnly, dynamic }. A type-only import leaves no trace in what is built. */
export function importsOf(root, file) {
  const t = ts(root), out = [], K = t.SyntaxKind
  const visit = (n) => {
    if (t.isImportDeclaration(n) && t.isStringLiteral(n.moduleSpecifier)) {
      const c = n.importClause, named = c?.namedBindings && t.isNamedImports(c.namedBindings) ? c.namedBindings.elements : null
      out.push({ spec: n.moduleSpecifier.text, typeOnly: Boolean(c?.isTypeOnly) || (Boolean(c) && !c.name && named !== null && named.length > 0 && named.every((e) => e.isTypeOnly)), dynamic: false })
    } else if (t.isExportDeclaration(n) && n.moduleSpecifier && t.isStringLiteral(n.moduleSpecifier)) {
      out.push({ spec: n.moduleSpecifier.text, typeOnly: n.isTypeOnly, dynamic: false })
    } else if (t.isCallExpression(n) && n.arguments.length === 1 && t.isStringLiteralLike(n.arguments[0]) && (n.expression.kind === K.ImportKeyword || (t.isIdentifier(n.expression) && n.expression.text === 'require'))) {
      out.push({ spec: n.arguments[0].text, typeOnly: false, dynamic: n.expression.kind === K.ImportKeyword })
    }
    t.forEachChild(n, visit)
  }
  visit(parse(root, file))
  return out
}
const TRY = ['', '.ts', '.tsx', '.mts', '.mjs', '.js', '.jsx', '.json', '.css', '/index.ts', '/index.tsx', '/index.js']
/** The file an import leads to, from the folder that holds src, or null for a package. */
export function resolve(root, from, spec) {
  const base = spec.startsWith('@/') ? `src/${spec.slice(2)}` : spec.startsWith('.') ? path.posix.normalize(`${path.posix.dirname(from)}/${spec}`) : null
  if (base === null) return null
  for (const x of TRY) if (fs.statSync(path.join(root, base + x), { throwIfNoEntry: false })?.isFile()) return base + x
  return `${base} (missing)`
}
/** Everything reached from the given files by imports that are built, with the way there. follow says which files are walked on from. */
export function reach(root, starts, follow = () => true) {
  const from = new Map(starts.map((f) => [f, null])), line = [...starts]
  while (line.length) {
    const f = line.shift()
    if (!/\.(?:tsx?|mts|mjs|jsx?)$/.test(f) || !follow(f)) continue
    for (const i of importsOf(root, f)) {
      if (i.typeOnly) continue
      const to = resolve(root, f, i.spec)
      if (to !== null && !to.endsWith('(missing)') && !from.has(to)) { from.set(to, f); line.push(to) }
    }
  }
  return from
}
/** The way from a start to a file, as a chain of paths. */
export function chain(from, file) { const out = []; for (let f = file; f; f = from.get(f)) out.unshift(f); return out }

const lit = (t, n) => (n && (t.isStringLiteralLike(n) || t.isNumericLiteral(n)) ? n.text : null)
const keyOf = (t, p) => (p.name && (t.isIdentifier(p.name) || t.isStringLiteralLike(p.name)) ? p.name.text : null)
const unwrap = (t, n) => { while (n && (t.isAsExpression(n) || t.isSatisfiesExpression(n) || t.isParenthesizedExpression(n))) n = n.expression; return n }
/** What a story file says about itself, read from its default export: { id, layer, covers, stories, waived, density, surfaces, plays }. Null when it has none. */
export function storyFile(root, file) {
  const t = ts(root), src = parse(root, file)
  let object = null
  for (const s of src.statements) {
    if (!t.isExportAssignment(s)) continue
    let e = unwrap(t, s.expression)
    if (t.isCallExpression(e)) e = unwrap(t, e.arguments[0])
    if (e && t.isObjectLiteralExpression(e)) object = e
  }
  if (object === null) return null
  const prop = (name) => unwrap(t, object.properties.find((p) => t.isPropertyAssignment(p) && keyOf(t, p) === name)?.initializer)
  const keys = (n) => (n && t.isObjectLiteralExpression(n) ? n.properties.map((p) => keyOf(t, p)).filter((k) => k !== null) : [])
  const list = (n) => (n && t.isArrayLiteralExpression(n) ? n.elements.map((e) => lit(t, e)).filter((k) => k !== null) : [])
  return { id: lit(t, prop('id')), layer: lit(t, prop('layer')), covers: list(prop('covers')), stories: keys(prop('stories')), waived: keys(prop('waived')), density: prop('density')?.kind === t.SyntaxKind.TrueKeyword, surfaces: list(prop('surfaces')) }
}
/** The folder of a story file under src/platform: its id as coverage holds it. */
export const folderOf = (file) => posix(path.posix.dirname(file)).replace(/^src\/platform\//, '')
