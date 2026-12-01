/* Node reads our TypeScript itself: types are stripped and nothing is transpiled, so a parameter property or an enum stops a unit test as it would stop Node.
   This only finds the files: the alias, missing extensions, folders, and our own JSON as a module (a package reads its JSON itself).   node --import ./scripts/platform/ts-hooks.mjs --test "<glob>" */
import fs from 'node:fs'
import path from 'node:path'
import { registerHooks } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
const SRC = path.resolve(import.meta.dirname, '../../src'), TRY = ['', '.ts', '.mts', '.mjs', '/index.ts']
registerHooks({
  resolve(spec, context, next) {
    const base = spec.startsWith('@/') ? path.join(SRC, spec.slice(2)) : spec.startsWith('.') && context.parentURL?.startsWith('file:') ? path.resolve(path.dirname(fileURLToPath(context.parentURL)), spec) : null
    const hit = base === null ? undefined : TRY.map((x) => base + x).find((f) => fs.statSync(f, { throwIfNoEntry: false })?.isFile())
    return hit ? { url: pathToFileURL(hit).href, shortCircuit: true } : next(spec, context)
  },
  load(url, context, next) {
    return url.startsWith('file:') && url.endsWith('.json') && !url.includes('/node_modules/') ? { format: 'module', source: `export default ${fs.readFileSync(fileURLToPath(url), 'utf8')}`, shortCircuit: true } : next(url, context)
  },
})
