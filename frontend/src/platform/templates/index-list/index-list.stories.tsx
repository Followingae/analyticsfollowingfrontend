import { moneyColumn, type Column, type RowBase } from '@/platform/core/lists/data-table'
import { moneyFilter, useListState, type FilterDef, type ViewDef } from '@/platform/core/lists/list-state'
import type { List } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, creatorRef, listFailed, listLoading, listOf, LONG_NAME, many, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { creator } from '@/platform/state/maps/creator.map'
import type { MoneyTile, Tile } from './index-list.types'
import { Index } from './index-list'
import { IndexSkeleton } from './index-list.skeleton'

interface Row extends RowBase { name: string; stage: string | null; followers: number | null; sell: number | null }
const VIEWS: readonly ViewDef[] = [{ id: 'all', label: 'All', own: false }, { id: 'to-price', label: 'To price', own: false, queue: true }]
const FILTERS: readonly FilterDef[] = [{ key: 'city', label: 'City', kind: 'choices', options: [{ value: 'dubai', label: 'Dubai' }] }, { key: 'added', label: 'Added', kind: 'dates' }, moneyFilter('sell', 'sell', 'Sell')]
const COLUMNS: readonly Column<Row>[] = [
    { kind: 'entity', id: 'name', header: 'Creator', width: 'minmax(220px,2fr)', phone: 'title', of: (r) => ({ kind: 'creator', id: r.id, name: r.name }) },
    { kind: 'status', id: 'stage', header: 'Stage', width: '150px', phone: 'status', map: creator, of: (r) => ({ state: r.stage }) },
    { kind: 'figure', id: 'followers', header: 'Followers', width: '110px', phone: 'meta', format: 'count', of: (r) => r.followers, what: 'Not measured', sort: 'server' },
    moneyColumn('sell', (r) => r.sell),
  ]
const STRIP: readonly (Tile | MoneyTile)[] = [{ id: 'all', label: 'Creators', value: 2431, unknown: 'Not counted' }, { id: 'to-price', label: 'To price', value: 12, unknown: 'Not counted', on: true }, { id: 'sold', label: 'Sold this month', cents: 24_000_000, side: 'sell', unknown: 'Not known' }]
const row = (i: number, name = creatorRef(i).name): Row => ({ id: `r${i}`, name, stage: creator.order[i % creator.order.length] ?? null, followers: 12_000 + i * 977, sell: 300_000 + i * 10_000 })
function Sample({ list, title = 'Creators' }: { list: List<Row>; title?: string }) {
    const state = useListState('kit.sample', { views: VIEWS, filters: FILTERS, sort: '-followers' })
    return (
      <Index screen="kit.sample" title={title} count={list.total} primary={{ verb: 'newList', run: () => undefined }} state={state} views={VIEWS} filters={FILTERS} search={{ label: 'Search creators' }} strip={STRIP}
        list={list} clear={{ line: 'Nobody to price.' }} sheet={(id) => <p>{id}</p>}
        table={{ label: 'Creators', noun: { one: 'creator', many: 'creators' }, columns: COLUMNS, href: (r) => `/work/creators/${r.id}`, verbs: ['openPage', 'addToList'], onVerb: () => undefined, bulk: { verbs: ['addToList'] }, onBulk: () => undefined }} />
    )
  }

export default defineStories({
  id: 'templates/index-list', layer: 'templates', covers: ['05:index-template'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <Sample list={listOf(many(12, (i) => row(i)), 2431)} /> },
    loading: { width: 'fill', render: () => <Sample list={listLoading()} /> },
    skeleton: { width: 'fill', render: () => <IndexSkeleton strip={3} columns={COLUMNS.map((c) => c.width)} /> },
    error: { width: 'fill', render: () => <Sample list={listFailed()} /> },
    offline: { width: 'fill', render: () => <Sample list={listFailed(0)} /> },
    'no-access': { width: 'fill', render: () => <Sample list={listFailed(403)} /> },
    empty: { width: 'fill', render: () => <Sample list={listOf([])} /> },
    'one-item': { width: 'fill', render: () => <Sample list={listOf([row(0)])} /> },
    'ten-thousand': { width: 'fill', render: () => <Sample list={listOf(many(10_000, (i) => row(i)))} /> },
    'long-name': { width: 'fill', render: () => <Sample title={LONG_NAME} list={listOf(many(3, (i) => ({ ...row(i, LONG_NAME), followers: NINE_DIGITS })))} /> },
    arabic: { width: 'fill', render: () => <Sample list={listOf(many(3, (i) => row(i, ARABIC_NAME)))} /> },
    phone: { width: 'fill', render: () => <Sample list={listOf(many(12, (i) => row(i)), 2431)} /> },
  },
})
