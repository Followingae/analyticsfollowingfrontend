/* The checks of the gate that are pure, each held with a fault planted in what it reads: a line of today changed, a declaration gone,
   a secret in an answer, an error counted. The checks that need a browser or a build are tried by hand at the end of wave 0. */
import assert from 'node:assert/strict'
import path from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

const at = (file: string): string => pathToFileURL(path.join(process.cwd(), 'scripts/platform', file)).href
test('a unit test that asks for a .tsx file is told so in words', async () => {
  const said = await import('@/platform/core/feedback/stub/stub').then(() => 'read', (e: unknown) => (e instanceof Error ? e.message : String(e)))
  assert.match(said, /src\/platform\/core\/feedback\/stub\/stub\.tsx cannot be read by a unit test or a script: it is a \.tsx file\. Move the logic/)
  assert.match(said, /Asked for by tests\/platform\/unit\/gate\.test\.mts/)
  // What is no file at all keeps Node's own answer.
  const none = await import(['@/platform/core/feedback/stub', 'nothing-here'].join('/')).then(() => 'read', (e: unknown) => (e instanceof Error ? e.message : String(e)))
  assert.doesNotMatch(none, /\.tsx file/)
})
type Allowed = { line: string; where: string; at: (c: { before: string; after: string; first: number }) => boolean }
const { changed, ALLOWED } = await import(at('frozen.mjs')) as { changed: (file: string, was: string, now: string, allowed?: Allowed[]) => string[]; ALLOWED: Record<string, Allowed[]> }
const { compare } = await import(at('css-additive.mjs')) as { compare: (tag: string[], ours: string[], today: (c: string) => string | null) => { problems: string[]; added: number } }
const { leaked, asked } = await import(at('leaks.mjs')) as { leaked: (v: unknown, side: RegExp) => string[]; asked: (source: string, paths: Record<string, string>) => { out: [string, boolean][]; skipped: string[] } }
const { count } = await import(at('old-errors.mjs')) as { count: (out: string) => { all: number; ours: string[] } }
const { classes, split, where } = await import(at('lint/where.mjs')) as { classes: (v: string) => string[]; split: (t: string) => { variants: string[]; utility: string }; where: (f: string) => { layer: string | null; free: boolean; rel: string } }

const WAS = 'import a from "a"\r\nexport default function Layout() {\r\n  return (\r\n      <DocumentTitle />\r\n      {children}\r\n  )\r\n}\r\n'
const SYNC = 'import { SwitchSync } from "@/platform/switches/switch-sync"', FILE = 'src/app/work/layout.tsx'
test('frozen: the listed lines, once, at their place, and nothing else', () => {
  const good = WAS.replace('import a from "a"\r\n', `import a from "a"\r\n${SYNC}\r\n`).replace('<DocumentTitle />\r\n', '<DocumentTitle />\r\n      <SwitchSync />\r\n')
  assert.deepEqual(changed(FILE, WAS, good), [])
  assert.deepEqual(changed(FILE, WAS, good.replaceAll('\r\n', '\n')), [], 'line ends are not a change')
  assert.equal(changed(FILE, WAS, WAS.replace('{children}', '{children} ')).length, 0, 'white space at an end is not a change')
  assert.match(changed(FILE, WAS, WAS.replace('  return (\r\n', '')).join(), /removed or changed/)
  assert.match(changed(FILE, WAS, WAS.replace('{children}', '{kids}')).join(), /removed or changed|added/)
  assert.match(changed(FILE, WAS, `${WAS}// one more line\r\n`).join(), /added "\/\/ one more line"/)
  assert.match(changed(FILE, WAS, good.replace('{children}\r\n', '{children}\r\n      <SwitchSync />\r\n')).join(), /wrong place|2 times/)
  assert.match(changed('src/app/page.tsx', WAS, good).join(), /takes only the lines listed/)
  assert.ok(Object.keys(ALLOWED).length >= 6)
})
const D = (sel: string, prop: string, value: string): string => [' ', sel, prop, value, ''].join(' | ').replace(/^ \| /, ' | ')
test('css-additive: nothing gone, order kept, the root takes only our variables, no class of today gains a meaning', () => {
  const tag = [D('.a', 'color', 'red'), D('.b', 'color', 'blue')], none = () => null
  assert.deepEqual(compare(tag, [tag[0] ?? '', D('.fp-x', 'gap', '1px'), tag[1] ?? ''], none).problems, [])
  assert.match(compare(tag, [tag[0] ?? ''], none).problems.join(), /gone or out of order/)
  assert.match(compare(tag, [tag[1] ?? '', tag[0] ?? ''], none).problems.join(), /gone or out of order/)
  assert.match(compare(tag, [...tag, D(':root', '--text-x', '12px')], none).problems.join(), /a value added on the root/)
  assert.deepEqual(compare(tag, [...tag, D(':root', '--text-x', 'var(--fp-text-x)')], none).problems, [])
  assert.match(compare(tag, [...tag, D('.card-grid', 'gap', '1px')], (c) => (c === 'card-grid' ? 'src/components/Old.tsx' : null)).problems.join(), /also occurs in src\/components\/Old.tsx/)
})
test('leaks: a key of a side in an answer is found at any depth, a null says nothing', () => {
  const client = /^(?:cost|margin|cost_.+|internal_notes?)$/
  assert.deepEqual(leaked({ data: [{ name: 'Sara', budget: 5, rootMargin: 1 }] }, client), [])
  assert.deepEqual(leaked({ data: [{ name: 'Sara', cost: 5 }] }, client), ['.data[0].cost'])
  assert.deepEqual(leaked({ data: { lines: [{ cost_reel_aed_cents: 1 }], internal_notes: 'x', margin: null } }, client), ['.data.lines[0].cost_reel_aed_cents', '.data.internal_notes'])
  const found = asked("export const a = (s) => call(A, 'GET', '/labels', { signal: s })\nexport const b = (s) => call(B, 'GET', PATH.views, { params: { sort }, signal: s })\nexport const c = (id) => call(C, 'GET', `/peek/${id}`)\nexport const d = () => call(D, 'POST', '/here')", { views: '/views' })
  assert.deepEqual(found.out, [['/labels', false], ['/views', true]])
  assert.equal(found.skipped.length, 1)
})
test('old errors: counted without what a build wrote, and ours are named', () => {
  const out = ['src/app/page.tsx(3,1): error TS2322: no', '.next/types/app/page.ts(1,1): error TS2344: no', 'src/platform/lib/id.ts(1,1): error TS1005: no', 'Found 3 errors.'].join('\n')
  assert.equal(count(out).all, 2)
  assert.deepEqual(count(out).ours, ['src/platform/lib/id.ts(1,1): error TS1005: no'])
})
test('lint helpers: a sentence is not a list of classes, a variant is not the utility, a path says its layer', () => {
  assert.deepEqual(classes('The price is fixed'), [])
  assert.deepEqual(classes('flex gap-s2 md:hover:bg-fill'), ['flex', 'gap-s2', 'md:hover:bg-fill'])
  assert.deepEqual(split('data-[state=open]:md:bg-fill'), { variants: ['data-[state=open]', 'md'], utility: 'bg-fill', negative: false })
  assert.equal(where('/any/where/src/platform/shell/console-root.tsx').layer, 'shell/console')
  assert.equal(where('src/platform/api/brand/review/client.ts').layer, 'api/brand')
  assert.equal(where('src/platform/core/data/tag/tag.stories.tsx').free, true)
  assert.equal(where('src/components/Old.tsx').layer, null)
})
