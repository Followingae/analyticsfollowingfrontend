/* The scaffold, run in a folder of its own with a small catalogue: what it writes for each kind of module, and what it refuses to write. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

interface Made { written: string[]; kept: string[] }
const lib = pathToFileURL(path.join(process.cwd(), 'scripts/platform/scaffold.mjs')).href
const { scaffold, published, TEMPLATE } = await import(lib) as {
  scaffold: (o: { root: string; kind: string; args: string[] }) => Promise<Made>
  published: (source: string, name: string) => { props: { name: string; params: string } | null; needs: string[]; values: boolean }
  TEMPLATE: Record<string, string>
}

const P = 'src/platform'
function ground(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fp-scaffold-'))
  fs.mkdirSync(path.join(root, P, 'kit'), { recursive: true })
  fs.copyFileSync(path.join(process.cwd(), P, 'kit/define.ts'), path.join(root, P, 'kit/define.ts'))
  const line = (covers: string[] = [], more: object = {}) => ({ owner: 'K1', wave: 'W1', covers, ...more })
  fs.writeFileSync(path.join(root, P, 'kit/catalogue.json'), JSON.stringify({ modules: {
    'primitives/separator': line(), 'core/feedback/stub': line(), 'core/data/status-chip': line(['02:status-chip']), 'core/lists/data-table': line(), 'core/lists/list-state': line(),
    'templates/index-list': line(['05:index-template'], { component: 'Index' }), 'screens/sample/list': line(),
  }, entries: {} }))
  return root
}
const read = (root: string, file: string): string => fs.readFileSync(path.join(root, file), 'utf8')
const put = (root: string, file: string, body: string): void => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), body) }
const refused = async (root: string, kind: string, args: string[]): Promise<string> => scaffold({ root, kind, args }).then(() => 'written', (e: unknown) => (e instanceof Error ? e.message : String(e)))

test('scaffold: a module of each kind', async () => {
  const root = ground()
  try {
    // A plain module: four files, the stub of core, every required story, its catalogue ids.
    const chip = await scaffold({ root, kind: 'module', args: ['core/data/status-chip'] })
    assert.equal(chip.written.length, 4)
    assert.match(read(root, `${P}/core/data/status-chip/status-chip.tsx`), /import \{ Stub \} from '@\/platform\/core\/feedback\/stub'[\s\S]*export function StatusChip\(_: StatusChipProps\)[\s\S]*<Stub name="StatusChip" \/>/)
    assert.equal(read(root, `${P}/core/data/status-chip/index.ts`), "export * from './status-chip'\nexport type * from './status-chip.types'\n")
    const stories = read(root, `${P}/core/data/status-chip/status-chip.stories.tsx`)
    for (const name of ['default:', 'loading:', "'long-name':", 'arabic:', "'no-data':"]) assert.ok(stories.includes(name), name)
    assert.ok(stories.includes("id: 'core/data/status-chip', layer: 'core', covers: ['02:status-chip']"))
    // A second run writes over nothing.
    assert.deepEqual((await scaffold({ root, kind: 'module', args: ['core/data/status-chip'] })).written, [])
    // A primitive stands below core and cannot draw core's stub.
    await scaffold({ root, kind: 'module', args: ['primitives/separator'] })
    const separator = read(root, `${P}/primitives/separator/separator.tsx`)
    assert.ok(!separator.includes('core/feedback/stub') && separator.includes('<span data-fp-stub="Separator" />'))
    // The stub is nobody's to scaffold: it would import itself.
    assert.match(await refused(root, 'module', ['core/feedback/stub']), /written by hand/)
    // Types that exist, with a type argument and with values beside the types: the stub signs them as they are, and the index hides no value.
    put(root, `${P}/core/lists/data-table/data-table.types.ts`, "export interface RowBase { id: string }\nexport interface DataTableProps<R extends RowBase, C = string> { rows: readonly R[]; pick?: C }\nexport const moneyColumn = (key: string) => ({ key })\n")
    await scaffold({ root, kind: 'module', args: ['core/lists/data-table'] })
    const table = read(root, `${P}/core/lists/data-table/data-table.tsx`)
    assert.ok(table.includes('export function DataTable<R extends RowBase, C = string>(_: DataTableProps<R, C>)') && table.includes("import type { DataTableProps, RowBase } from './data-table.types'"), table)
    assert.equal(read(root, `${P}/core/lists/data-table/index.ts`), "export * from './data-table'\nexport * from './data-table.types'\n")
    assert.equal(read(root, `${P}/core/lists/data-table/data-table.types.ts`).includes('Nothing yet'), false, 'the types that were there are kept')
    // A hook has no Props: nothing is written, and the message says why.
    put(root, `${P}/core/lists/list-state/list-state.types.ts`, 'export interface ListState { query: string }\nexport const moneyFilter = 1\n')
    assert.match(await refused(root, 'module', ['core/lists/list-state']), /exports no Props/)
    assert.equal(fs.existsSync(path.join(root, `${P}/core/lists/list-state/list-state.tsx`)), false)
    // A component that is not named after its folder takes the name its catalogue line gives.
    await scaffold({ root, kind: 'module', args: ['templates/index-list'] })
    assert.ok(read(root, `${P}/templates/index-list/index-list.tsx`).includes('export function Index(_: IndexProps)'))
    assert.ok(read(root, `${P}/templates/index-list/index-list.types.ts`).includes('export interface IndexProps'))
    assert.match(await refused(root, 'module', ['core/data/nothing']), /has no line/)
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})
test('scaffold: a screen says who may open it, and a page waits with the skeleton of its template', async () => {
  const root = ground()
  try {
    assert.match(await refused(root, 'screen', ['sample/list', 'index', 'Creators']), /who may open it/)
    assert.match(await refused(root, 'screen', ['sample/list', 'table', 'Creators', 'everyone']), /is no template/)
    await scaffold({ root, kind: 'screen', args: ['sample/list', 'index', 'Creators', 'creators, sell'] })
    assert.ok(read(root, `${P}/screens/sample/list/screen.ts`).includes("id: 'sample.list', page: 'sample/list', name: 'Creators', modules: ['creators', 'sell'], phone: 'cards'"))
    fs.rmSync(path.join(root, `${P}/screens/sample/list/screen.ts`))
    await scaffold({ root, kind: 'screen', args: ['sample/list', 'index', 'Creators', 'everyone'] })
    assert.ok(read(root, `${P}/screens/sample/list/screen.ts`).includes("modules: 'everyone'"))
    assert.match(await refused(root, 'page', ['console', 'sample/list', 'screens/sample/list']), /its template/)
    await scaffold({ root, kind: 'page', args: ['console', 'sample/list', 'screens/sample/list', 'index'] })
    assert.equal(read(root, 'src/app/platform/(console)/sample/list/page.tsx'), "import { SampleList } from '@/platform/screens/sample/list'\nexport default function Page() { return <SampleList /> }\n")
    const loading = read(root, 'src/app/platform/(console)/sample/list/loading.tsx')
    assert.ok(loading.includes("import { IndexSkeleton } from '@/platform/templates/index-list'") && loading.includes('return <IndexSkeleton />'))
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})
test('scaffold: what a types file publishes, and where every template lives', () => {
  assert.deepEqual(published('export interface ButtonProps { a: 1 }\nexport type Kind = 1\n', 'Button'), { props: { name: 'ButtonProps', params: '' }, needs: [], values: false })
  assert.deepEqual(published("export type { RowBase } from './x'\nexport interface TableProps<R extends RowBase, K extends Other> { rows: R[]; k: K }\n", 'Table').needs, ['RowBase'])
  assert.deepEqual(published('export type IndexProps<R extends RowBase> = { rows: R[] }\nexport interface IndexSkeletonProps { n: number }\n', 'Index').props, { name: 'IndexProps', params: '<R extends RowBase>' })
  assert.equal(published('export interface AProps { a: 1 }\nexport interface BProps { b: 1 }\n', 'Tabs').props, null)
  assert.equal(published('export interface ListState { q: string }\n', 'ListState').props, null)
  for (const [template, folder] of Object.entries(TEMPLATE)) {
    const skeleton = `${template.charAt(0).toUpperCase()}${template.slice(1)}Skeleton`
    assert.ok(fs.readFileSync(path.join(process.cwd(), P, 'templates', folder, 'index.ts'), 'utf8').includes('.skeleton'), `${folder} exports its skeleton`)
    assert.ok(fs.readFileSync(path.join(process.cwd(), P, 'templates', folder, `${folder}.skeleton.tsx`), 'utf8').includes(`export function ${skeleton}(`), skeleton)
  }
})
