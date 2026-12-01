/* Scaffolds what is the same for everybody, so nobody types it: a module with its published types, a typed stub and a story file with every
   required name; a screen with its manifest; a page file of two lines with its loading file. It never writes over a file that exists.
   node scripts/platform/scaffold.mjs module core/data/status-chip
   node scripts/platform/scaffold.mjs screen creators/all index "All creators" creators,sell      (the modules that open it, or the word everyone)
   node scripts/platform/scaffold.mjs page console creators/all screens/creators/all index      (from the folder that holds src)
   A module whose types file exists is scaffolded from it: the stub takes the name and the type arguments of the Props it exports. A module that is a
   hook or a helper exports no Props and gets no stub. The component's name is its folder's, or the `component` of its line in kit/catalogue.json. */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import './ts-hooks.mjs'
import { started, text } from './ours.mjs'

const P = 'src/platform'
const pascal = (s) => s.split(/[-_]/).map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join('')
const camel = (s) => { const p = pascal(s); return p.charAt(0).toLowerCase() + p.slice(1) }
const GROUP = { console: '(console)', brand: '(brand)', public: '(public)' }
/** The folder of each template under templates/. Its skeleton is <Name>Skeleton, drawn without props. */
export const TEMPLATE = { home: 'home', index: 'index-list', record: 'record', board: 'board', decide: 'decide-queue', chase: 'chase-list', inbox: 'inbox', calendar: 'calendar', create: 'create-flow', workspace: 'workspace', report: 'report', settings: 'settings', document: 'document', room: 'room' }
const storyName = (s) => (/^[a-z]+$/.test(s) ? s : `'${s}'`)

/** What a types file that exists publishes: the Props the stub signs, with its type parameters, and whether the file holds values as well as types. */
export function published(source, N) {
  const all = [...source.matchAll(/^export (?:interface|type) (\w+Props)\b(<[^>{]*>)?/gm)].map((m) => ({ name: m[1], params: m[2] ?? '' }))
  const props = all.find((p) => p.name === `${N}Props`) ?? (all.length === 1 ? all[0] : null)
  // What the type parameters name and the file publishes is imported with the Props: "R extends RowBase" needs RowBase.
  const exported = new Set([...source.matchAll(/^export (?:interface|type|const|function|class) (\w+)/gm)].map((m) => m[1]).concat([...source.matchAll(/^export (?:type )?\{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/\s+as\s+/).at(-1)))))
  const needs = props === null ? [] : [...new Set(props.params.match(/\b[A-Z]\w+\b/g) ?? [])].filter((x) => exported.has(x) && x !== props.name)
  return { props, needs, values: /^export (?:const|function|class|enum|let)\b/m.test(source) }
}
/** "<R extends RowBase, C = string>" as it is passed on: "<R, C>". */
const passed = (params) => (params === '' ? '' : `<${params.slice(1, -1).split(',').map((p) => p.trim().split(/\s/)[0]).join(', ')}>`)

async function files(root, kind, args) {
  const catalogue = JSON.parse(text(path.join(root, P, 'kit/catalogue.json')))
  const { REQUIRED } = await import(pathToFileURL(path.join(root, P, 'kit/define.ts')).href)
  if (kind === 'module') {
    const [folder = ''] = args, layer = folder.split('/')[0], name = folder.split('/').at(-1), line = catalogue.modules[folder]
    if (!REQUIRED[layer]) throw new Error(`"${layer}" is no layer with modules. Layers: ${Object.keys(REQUIRED).join(', ')}.`)
    if (!line) throw new Error(`${folder} has no line in ${P}/kit/catalogue.json. The integrator adds a new module there first.`)
    if (folder === 'core/feedback/stub') throw new Error('core/feedback/stub is the stub itself. It is written by hand and every other stub draws it.')
    const typesFile = path.join(root, P, folder, `${name}.types.ts`), has = fs.existsSync(typesFile), from = has ? published(text(typesFile), line.component ?? pascal(name)) : null
    if (has && from.props === null) throw new Error(`${P}/${folder}/${name}.types.ts exports no Props, or several and none named after the module: a hook, a helper or a module of several components gets its stub by hand, signed with the names its types publish.`)
    const N = line.component ?? (from ? from.props.name.replace(/Props$/, '') : pascal(name)), params = from?.props.params ?? '', types = [`${N}Props`, ...(from?.needs ?? [])].join(', ')
    const stories = REQUIRED[layer].map((s) => `    ${storyName(s)}: { render: () => <${N} /> },`).join('\n')
    // A primitive is below core: it cannot draw core's stub, so its place is a plain element with the same mark.
    const stub = layer === 'primitives'
      ? `import type { ${types} } from './${name}.types'\n\n/** Not built yet: its place, with its name. */\nexport function ${N}${params}(_: ${N}Props${passed(params)}) {\n  return <span data-fp-stub="${N}" />\n}\n`
      : `import { Stub } from '@/platform/core/feedback/stub'\nimport type { ${types} } from './${name}.types'\n\n/** Not built yet: a box with its name, where it will stand. */\nexport function ${N}${params}(_: ${N}Props${passed(params)}) {\n  return <Stub name="${N}" />\n}\n`
    return [
      // A types file that holds values (a column helper, a list of names) is exported whole: "export type *" would hide them from every importer.
      [`${P}/${folder}/index.ts`, `export * from './${name}'\nexport ${from?.values ? '' : 'type '}* from './${name}.types'\n`],
      [`${P}/${folder}/${name}.types.ts`, `/** The published contract of ${N}. Written before its wave; changed only by the integrator. */\nexport interface ${N}Props { /** Nothing yet. */ children?: never }\n`],
      [`${P}/${folder}/${name}.tsx`, stub],
      [`${P}/${folder}/${name}.stories.tsx`, `import { defineStories } from '@/platform/kit/define'\nimport { ${N} } from './${name}'\n\nexport default defineStories({\n  id: '${folder}', layer: '${layer}', covers: [${line.covers.map((c) => `'${c}'`).join(', ')}],\n  stories: {\n${stories}\n  },\n})\n`],
    ]
  }
  if (kind === 'screen') {
    const [at = '', template, title, modules] = args, [area, screen] = at.split('/'), N = pascal(area ?? '') + pascal(screen ?? ''), folder = `screens/${at}`
    if (!area || !screen || !template || !title || !modules) throw new Error('A screen needs its area/screen, its template, its name and who may open it: scaffold.mjs screen creators/all index "All creators" creators,sell. The last word is the modules of the viewer that open the page, or everyone for the whole team: it is a decision, so it is written.')
    if (!TEMPLATE[template]) throw new Error(`"${template}" is no template. Templates: ${Object.keys(TEMPLATE).join(' ')}.`)
    const who = modules === 'everyone' ? "'everyone'" : `[${modules.split(',').map((m) => `'${m.trim()}'`).join(', ')}]`
    const stories = REQUIRED.screens.map((s) => `    ${storyName(s)}: { render: () => <${N} />, answers: {} },`).join('\n')
    return [
      [`${P}/${folder}/index.ts`, `export * from './${screen}'\n`],
      [`${P}/${folder}/screen.ts`, `import type { ScreenManifest } from '@/platform/shell/manifest'\n\nconst screen: ScreenManifest = { id: '${area}.${camel(screen)}', page: '${at}', name: '${title}', modules: ${who}, phone: 'cards' }\nexport default screen\n`],
      [`${P}/${folder}/${screen}.tsx`, `'use client'\nimport { Stub } from '@/platform/core/feedback/stub'\n\n/** Not built yet. It will be drawn with the ${template} template. */\nexport function ${N}() {\n  return <Stub name="${N}" size="page" />\n}\n`],
      [`${P}/${folder}/${screen}.stories.tsx`, `import { defineStories } from '@/platform/kit/define'\nimport { ${N} } from './${screen}'\n\nexport default defineStories({\n  id: '${folder}', layer: 'screens', covers: [${(catalogue.modules[folder]?.covers ?? []).map((c) => `'${c}'`).join(', ')}],\n  stories: {\n${stories}\n  },\n})\n`],
    ]
  }
  if (kind === 'page') {
    const [group, page, folder, template] = args, parts = (folder ?? '').split('/'), N = pascal(parts[1] ?? '') + pascal(parts[2] ?? '')
    if (!GROUP[group] || !page || parts.length < 3 || !TEMPLATE[template]) throw new Error(`A page needs its root, its page folder, its screen and its template: scaffold.mjs page console creators/all screens/creators/all index. Templates: ${Object.keys(TEMPLATE).join(' ')}.`)
    const dir = `src/app/platform/${GROUP[group]}/${page}`, S = `${pascal(template)}Skeleton`
    return [
      [`${dir}/page.tsx`, `import { ${N} } from '@/platform/${folder}'\nexport default function Page() { return <${N} /> }\n`],
      [`${dir}/loading.tsx`, `import { ${S} } from '@/platform/templates/${TEMPLATE[template]}'\n/** What stands while the page's own code arrives: the skeleton of its template. */\nexport default function Loading() { return <${S} /> }\n`],
    ]
  }
  throw new Error('scaffold.mjs module <folder> | screen <area/screen> <template> "<name>" <modules or everyone> | page <console|brand|public> <page> <screen folder> <template>')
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
