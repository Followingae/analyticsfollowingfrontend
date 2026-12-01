/* Where a file stands, and what the words in it are: the two questions every rule of the platform's lint asks. */
import path from 'node:path'

const posix = (p) => p.split(path.sep).join('/')
const HOME = /(?:^|\/)(src\/platform|src\/app\/platform|tests\/platform|scripts\/platform)\//
const BASE = /\.(?:stories\.tsx|test\.mts|spec\.ts|types\.ts|tsx|mts|mjs|cjs|ts)$/

/** A file of ours as the rules see it.
 *  rel: from the folder that holds src. p: under src/platform ('' elsewhere). seg: p in parts. layer: the row of the import table.
 *  free: a place that may import anything (the Kit, stories, unit tests, generated files). */
export function where(filename) {
  const full = posix(filename), m = HOME.exec(full)
  const rel = m ? full.slice(m.index === 0 ? 0 : m.index + 1) : full.split('/').at(-1) ?? full
  const inSrc = rel.startsWith('src/platform/'), p = inSrc ? rel.slice('src/platform/'.length) : '', seg = p.split('/')
  const top = seg[0] ?? '', name = (seg.at(-1) ?? '').replace(BASE, '')
  let layer = null
  if (rel.startsWith('src/app/platform/')) layer = 'app'
  else if (inSrc) {
    if (top === 'api') layer = seg[1] === 'brand' || seg[1] === 'public' ? `api/${seg[1]}` : 'api'
    else if (top === 'shell') layer = name.startsWith('console-') ? 'shell/console' : name === 'brand-root' || name === 'public-root' ? 'shell/outside' : 'shell'
    else layer = top
  }
  const stories = rel.endsWith('.stories.tsx'), test = rel.endsWith('.test.mts')
  const kit = top === 'kit' || p.startsWith('foundations/kit/')
  return { rel, p, seg, top, name, layer, stories, test, kit, free: inSrc && (kit || top === 'generated' || stories || test), ours: Boolean(m) || !rel.includes('/') }
}
/** True when the file is in one of the named layers. */
export const inLayer = (w, layers) => w.layer !== null && layers.includes(w.layer)
/** Shared and everything built on it: the layers that may type no size of their own. */
export const ABOVE_CORE = ['shared', 'domain', 'messaging', 'brand', 'templates', 'screens', 'brand-screens', 'public-screens', 'slots', 'app']
/** The layers a client's page is made of. */
export const BRAND_SAFE = ['shared', 'templates', 'brand', 'api/brand', 'api/public', 'brand-screens', 'public-screens', 'slots']
/** Exceptions are files named in the config beside the rule, each with its reason. options[0] is { allow: [{ file, why }] }; file is a path or a path that ends in a star. */
export function excused(context, w) {
  const allow = context.options[0]?.allow ?? []
  return allow.some((a) => (a.file.endsWith('*') ? w.rel.startsWith(a.file.slice(0, -1)) : w.rel === a.file))
}
export const schema = [{ type: 'object', properties: { allow: { type: 'array', items: { type: 'object', properties: { file: { type: 'string' }, why: { type: 'string', minLength: 12 } }, required: ['file', 'why'], additionalProperties: false } } }, additionalProperties: false }]

/** A name in the list of a story file's stories: a key, and no class whatever it looks like ('start-read'). */
const storyName = (node) => { const p = node.parent, list = p?.parent?.parent; return p?.type === 'Property' && p.key === node && !p.computed && list?.type === 'Property' && list.key.name === 'stories' }
/** Every text a file writes: string literals and the fixed parts of templates, each with its node. JSX text is not a class and is left to the words rule. */
export function texts(onText) {
  return {
    Literal(node) { if (typeof node.value === 'string' && !storyName(node)) onText(node.value, node) },
    TemplateElement(node) { onText(node.value.cooked ?? node.value.raw, node) },
  }
}
/** The utility of a class without its variants: 'md:hover:bg-lime' is ['md', 'hover'] and 'bg-lime'. A colon inside brackets belongs to the value. */
export function split(token) {
  const parts = []
  let depth = 0, from = 0
  for (let i = 0; i < token.length; i++) {
    const c = token[i]
    if (c === '[' || c === '(') depth++
    else if (c === ']' || c === ')') depth--
    else if (c === ':' && depth === 0) { parts.push(token.slice(from, i)); from = i + 1 }
  }
  const utility = token.slice(from).replace(/^!/, '').replace(/!$/, '')
  return { variants: parts, utility: utility.replace(/^-/, ''), negative: utility.startsWith('-') }
}
const SHAPE = /^(?:[@\w[\]=&>.~*()'"/%-]+:)*!?-?[a-z@][\w]*(?:-[\w./%[\]()#,:+*-]+)?!?$/
const KNOWN = /^(?:bg|text|font|leading|tracking|p[xytbse]?|m[xytbse]?|gap|gap-[xy]|space-[xy]|w|h|size|min-[wh]|max-[wh]|flex|grid|col|row|auto|grow|shrink|basis|items|justify|self|place|rounded|border|ring|outline|shadow|opacity|inset|top|bottom|start|end|left|right|z|overflow|aspect|order|line-clamp|duration|delay|ease|animate|transition|fill|stroke|divide|object|cursor|select|pointer-events|sr|not-sr)-/
/** An entry of the catalogue as a story file's covers names it: its part in two digits, a colon, its name ('03:size-band'). No variant of a class is a number. */
const ENTRY = /^\d{2}:[a-z][a-z0-9-]*$/
/** True when a text reads as a list of classes: every word has the shape of a utility and one of them is a known family with a value. Sentences do not,
 *  and neither does the id of a catalogue entry. */
export function classList(value) {
  const words = value.trim().split(/\s+/).filter(Boolean)
  return words.length > 0 && words.every((t) => SHAPE.test(t) && !ENTRY.test(t)) && words.some((t) => KNOWN.test(split(t).utility))
}
/** The classes of a text, or none when it is not a list of classes. */
export const classes = (value) => (classList(value) ? value.trim().split(/\s+/).filter(Boolean) : [])
/** True when a node stands inside className, or inside a call of cn or cva: a place whose every text is a class, whatever it looks like. */
export function inClassPlace(node) {
  for (let n = node.parent; n; n = n.parent) {
    if (n.type === 'JSXAttribute') return n.name.name === 'className'
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && (n.callee.name === 'cn' || n.callee.name === 'cva')) return true
    if (n.type === 'Program' || n.type === 'FunctionDeclaration') return false
  }
  return false
}
/** The classes a text holds, read strictly where the place says it is a class and by its looks elsewhere. */
export const classesAt = (value, node) => (inClassPlace(node) ? value.trim().split(/\s+/).filter(Boolean) : classes(value))
