/* Scaffolds what is the same for everybody, so nobody types it: a module with its published types, a typed stub and a story file with every
   required name; a screen with its manifest; a page file of two lines with its loading file. It never writes over a file that exists.
   node scripts/platform/scaffold.mjs module core/data/status-chip
   node scripts/platform/scaffold.mjs screen creators/all index "All creators"
   node scripts/platform/scaffold.mjs page console creators/all screens/creators/all            (from the folder that holds src) */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import './ts-hooks.mjs'
import { started, text } from './ours.mjs'

const P = 'src/platform'
const pascal = (s) => s.split(/[-_]/).map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join('')
const camel = (s) => { const p = pascal(s); return p.charAt(0).toLowerCase() + p.slice(1) }
const GROUP = { console: '(console)', brand: '(brand)', public: '(public)' }

async function files(root, kind, args) {
  const catalogue = JSON.parse(text(path.join(root, P, 'kit/catalogue.json')))
  const { REQUIRED } = await import(pathToFileURL(path.join(root, P, 'kit/define.ts')).href)
  if (kind === 'module') {
    const [folder] = args, layer = folder.split('/')[0], name = folder.split('/').at(-1), N = pascal(name), line = catalogue.modules[folder]
    if (!REQUIRED[layer]) throw new Error(`"${layer}" is no layer with modules. Layers: ${Object.keys(REQUIRED).join(', ')}.`)
    if (!line) throw new Error(`${folder} has no line in ${P}/kit/catalogue.json. The integrator adds a new module there first.`)
    const stories = REQUIRED[layer].map((s) => `    ${/^[a-z]+$/.test(s) ? s : `'${s}'`}: { render: () => <${N} /> },`).join('\n')
    return [
      [`${P}/${folder}/index.ts`, `export * from './${name}'\nexport type * from './${name}.types'\n`],
      [`${P}/${folder}/${name}.types.ts`, `/** The published contract of ${N}. Written before its wave; changed only by the integrator. */\nexport interface ${N}Props { /** Nothing yet. */ children?: never }\n`],
      [`${P}/${folder}/${name}.tsx`, `import { Stub } from '@/platform/core/feedback/stub'\nimport type { ${N}Props } from './${name}.types'\n\n/** Not built yet: a box with its name, where it will stand. */\nexport function ${N}(_: ${N}Props) {\n  return <Stub name="${N}" />\n}\n`],
      [`${P}/${folder}/${name}.stories.tsx`, `import { defineStories } from '@/platform/kit/define'\nimport { ${N} } from './${name}'\n\nexport default defineStories({\n  id: '${folder}', layer: '${layer}', covers: [${line.covers.map((c) => `'${c}'`).join(', ')}],\n  stories: {\n${stories}\n  },\n})\n`],
    ]
  }
  if (kind === 'screen') {
    const [at, template, title] = args, [area, screen] = at.split('/'), N = pascal(area) + pascal(screen), folder = `screens/${at}`
    if (!area || !screen || !template || !title) throw new Error('A screen needs its area/screen, its template and its name: scaffold.mjs screen creators/all index "All creators".')
    const stories = REQUIRED.screens.map((s) => `    ${/^[a-z]+$/.test(s) ? s : `'${s}'`}: { render: () => <${N} />, answers: {} },`).join('\n')
    return [
      [`${P}/${folder}/index.ts`, `export * from './${screen}'\n`],
      [`${P}/${folder}/screen.ts`, `import type { ScreenManifest } from '@/platform/shell/manifest'\n\nconst screen: ScreenManifest = { id: '${area}.${camel(screen)}', page: '${at}', name: '${title}', modules: 'everyone', phone: 'cards' }\nexport default screen\n`],
      [`${P}/${folder}/${screen}.tsx`, `'use client'\nimport { Stub } from '@/platform/core/feedback/stub'\n\n/** Not built yet. It will be drawn with the ${template} template. */\nexport function ${N}() {\n  return <Stub name="${N}" />\n}\n`],
      [`${P}/${folder}/${screen}.stories.tsx`, `import { defineStories } from '@/platform/kit/define'\nimport { ${N} } from './${screen}'\n\nexport default defineStories({\n  id: '${folder}', layer: 'screens', covers: [${(catalogue.modules[folder]?.covers ?? []).map((c) => `'${c}'`).join(', ')}],\n  stories: {\n${stories}\n  },\n})\n`],
    ]
  }
  if (kind === 'page') {
    const [group, page, folder] = args, parts = (folder ?? '').split('/'), N = pascal(parts[1] ?? '') + pascal(parts[2] ?? '')
    if (!GROUP[group] || !page || parts.length < 3) throw new Error('A page needs its root, its page folder and its screen: scaffold.mjs page console creators/all screens/creators/all.')
    const dir = `src/app/platform/${GROUP[group]}/${page}`
    return [
      [`${dir}/page.tsx`, `import { ${N} } from '@/platform/${folder}'\nexport default function Page() { return <${N} /> }\n`],
      [`${dir}/loading.tsx`, `/** The page's skeleton, drawn by its template until the screen is here. */\nexport default function Loading() { return null }\n`],
    ]
  }
  throw new Error('scaffold.mjs module <folder> | screen <area/screen> <template> "<name>" | page <console|brand|public> <page> <screen folder>')
}

export async function scaffold({ root, kind, args }) {
  const written = [], kept = []
  for (const [file, body] of await files(root, kind, args)) {
    const at = path.join(root, file)
    if (fs.existsSync(at)) { kept.push(file); continue }
    fs.mkdirSync(path.dirname(at), { recursive: true })
    fs.writeFileSync(at, body)
    written.push(file)
  }
  return { written, kept }
}

if (started(import.meta)) {
  try {
    const r = await scaffold({ root: process.cwd(), kind: process.argv[2], args: process.argv.slice(3) })
    for (const f of r.written) console.log(`written ${f}`)
    for (const f of r.kept) console.log(`kept    ${f} (it exists)`)
  } catch (e) { console.log(e instanceof Error ? e.message : String(e)); process.exit(1) }
}
