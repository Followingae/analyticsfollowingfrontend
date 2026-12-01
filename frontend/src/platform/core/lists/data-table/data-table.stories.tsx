import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, creatorRef, listFailed, listOf, LONG_NAME, many, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { booking } from '@/platform/state/maps/booking.map'
import { moneyColumn, type Column, type DataTableProps, type RowBase } from './data-table.types'
import { DataTable, DataTableSkeleton } from './data-table'

interface Row extends RowBase { name: string; stage: string | null; followers: number | null; sell: number | null; added: string | null }
const COLUMNS: readonly Column<Row>[] = [
    { kind: 'entity', id: 'name', header: 'Creator', width: 'minmax(220px,2fr)', phone: 'title', of: (r) => ({ kind: 'creator', id: r.id, name: r.name }) },
    { kind: 'status', id: 'stage', header: 'Stage', width: '150px', phone: 'status', map: booking, of: (r) => ({ state: r.stage }) },
    { kind: 'figure', id: 'followers', header: 'Followers', width: '110px', phone: 'meta', format: 'count', of: (r) => r.followers, what: 'Not measured', sort: 'server' },
    { kind: 'date', id: 'added', header: 'Added', width: '120px', phone: 'hidden', mode: 'past', of: (r) => r.added, what: 'No date', priority: 3 },
    moneyColumn('sell', (r) => r.sell),
  ]
const row = (i: number): Row => ({ id: `r${i}`, name: creatorRef(i).name, stage: booking.order[i % booking.order.length] ?? null, followers: 12_000 + i * 977, sell: 300_000 + i * 10_000, added: at(-i, '10:00') })
const BASE = {
    label: 'Creators', noun: { one: 'creator', many: 'creators' }, columns: COLUMNS, href: (r: Row) => `/work/creators/${r.id}`, onOpen: () => undefined,
    sorts: [], onSorts: () => undefined, columnsState: { order: [], hidden: [], widths: {} }, onColumns: () => undefined,
    verbs: ['openPage', 'addToList'], onVerb: () => undefined, filtered: false, onClearFilters: () => undefined,
  } satisfies Omit<DataTableProps<Row>, 'list'>

export default defineStories({
  id: 'core/lists/data-table', layer: 'core', covers: ['02:data-table'],
  density: true,
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <DataTable {...BASE} list={listOf(many(8, row), 2431)} /> },
    loading: { width: 'fill', render: () => <DataTableSkeleton columns={COLUMNS.map((c) => c.width)} /> },
    'long-name': { width: 'fill', render: () => <DataTable {...BASE} list={listOf(many(3, (i) => ({ ...row(i), name: LONG_NAME, followers: NINE_DIGITS })))} /> },
    arabic: { width: 'fill', render: () => <DataTable {...BASE} list={listOf(many(3, (i) => ({ ...row(i), name: ARABIC_NAME })))} /> },
    'no-data': { width: 'fill', render: () => <DataTable {...BASE} list={listOf(many(3, (i) => ({ ...row(i), stage: null, followers: null, sell: null, added: null })))} /> },
    'no-matches': { width: 'fill', render: () => <DataTable {...BASE} filtered list={listOf<Row>([])} /> },
    failed: { width: 'fill', render: () => <DataTable {...BASE} list={listFailed<Row>()} /> },
    rows: { width: 'fill', render: () => <DataTable {...BASE} tall row={(r) => <span>{r.name}</span>} list={listOf(many(4, row))} /> },
  },
})
