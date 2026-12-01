/* Node reads our TypeScript itself: types are stripped and nothing is transpiled, so a parameter property or an enum stops a unit test as it would stop Node.
   This only finds the files: the alias, missing extensions, folders, and our own JSON as a module (a package reads its JSON itself).   node --import ./scripts/platform/ts-hooks.mjs --test "<glob>" */
import fs from 'node:fs'
import path from 'node:path'
import { registerHooks } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
const SRC = path.resolve(import.meta.dirname, '../../src'), TRY = ['', '.ts', '.mts', '.mjs', '/index.ts']
// Node says once per run that it read TypeScript from a package without a type. It is true and it is meant, so it is not said to whoever runs a
// script of ours. Every other warning is printed as Node prints it.
const emit = process.emitWarning.bind(process)
process.emitWarning = (warning, ...more) => { if ((more[0]?.code ?? more[1]) !== 'MODULE_TYPELESS_PACKAGE_JSON') emit(warning, ...more) }
registerHooks({
  resolve(spec, context, next) {
    const base = spec.startsWith('@/') ? path.join(SRC, spec.slice(2)) : spec.startsWith('.') && context.parentURL?.startsWith('file:') ? path.resolve(path.dirname(fileURLToPath(context.parentURL)), spec) : null
    const hit = base === null ? undefined : TRY.map((x) => base + x).find((f) => fs.statSync(f, { throwIfNoEntry: false })?.isFile())
    // Node strips types and cannot read JSX. Said here in words: its own message would only be that the module cannot be found.
    const drawn = hit || base === null ? undefined : ['.tsx', '/index.tsx'].map((x) => base + x).find((f) => fs.statSync(f, { throwIfNoEntry: false })?.isFile())
    if (drawn) throw new Error(`${path.relative(process.cwd(), drawn).split(path.sep).join('/')} cannot be read by a unit test or a script: it is a .tsx file. Move the logic that is tested into a .ts file of the folder (<name>.pure.ts) and import that.${context.parentURL?.startsWith('file:') ? ` Asked for by ${path.relative(process.cwd(), fileURLToPath(context.parentURL)).split(path.sep).join('/')}.` : ''}`)
    return hit ? { url: pathToFileURL(hit).href, shortCircuit: true } : next(spec, context)
  },
  load(url, context, next) {
    return url.startsWith('file:') && url.endsWith('.json') && !url.includes('/node_modules/') ? { format: 'module', source: `export default ${fs.readFileSync(fileURLToPath(url), 'utf8')}`, shortCircuit: true } : next(url, context)
  },
})
