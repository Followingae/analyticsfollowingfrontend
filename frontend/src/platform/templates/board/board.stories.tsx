import type { RowBase } from '@/platform/core/lists/data-table'
import { useListState, type FilterDef, type ListState, type ViewDef } from '@/platform/core/lists/list-state'
import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, creatorRef, failed, loading, LONG_NAME, many, ready } from '@/platform/kit/fixtures/core'
import { booking } from '@/platform/state/maps/booking.map'
import { Board } from './board'
import { BoardSkeleton } from './board.skeleton'

interface Row extends RowBase { name: string; stage: (typeof LANES)[number] }
const LANES = ['enrolled', 'rate_agreed', 'contracted', 'briefed'] as const
const VIEWS: readonly ViewDef[] = [{ id: 'all', label: 'All', own: false }]
const FILTERS: readonly FilterDef[] = [{ key: 'owner', label: 'Owner', kind: 'person' }]
const row = (i: number, name = creatorRef(i).name): Row => ({ id: `r${i}`, name, stage: LANES[i % LANES.length] ?? 'enrolled' })
function Sample({ read, title = 'Bookings' }: { read: (lane: number) => Read<readonly Row[]>; title?: string }) {
    const state = useListState('kit.sample', { views: VIEWS, filters: FILTERS })
    return (
      <Board screen="kit.sample" title={title} state={state} filters={FILTERS} map={booking} lanes={LANES.map((s, i) => ({ state: s, read: read(i) }))} stateOf={(r: Row) => r.stage} name={(r) => r.name}
        card={(r) => <p dir="auto">{r.name}</p>} href={(r) => `/work/campaigns/c1/bookings/${r.id}`} onOpen={() => undefined} onMove={() => undefined} sheet={(id) => <p>{id}</p>} />
    )
  }
const nothing = (): void => undefined
const STATE: ListState = { query: {}, view: 'all', q: '', sorts: [], setSorts: nothing, filtered: false, shape: 'table', columns: { order: [], hidden: [], widths: {} }, setColumns: nothing, set: nothing, clear: nothing, open: null, openRow: nothing, openOther: nothing, close: nothing, selection: { ids: new Set<string>(), all: false, onChange: nothing }, views: VIEWS, dirty: false, save: null }

export default defineStories({
  id: 'templates/board', layer: 'templates', covers: ['05:board-template'],
  stories: {
    default: { width: 'fill', render: () => <Sample read={(lane) => ready(many(3, (i) => row(i * 4 + lane)))} /> },
    loading: { width: 'fill', render: () => <Sample read={() => loading()} /> },
    skeleton: { width: 'fill', render: () => <BoardSkeleton lanes={4} /> },
    error: { width: 'fill', render: () => <Sample read={(lane) => (lane === 1 ? failed() : ready(many(2, (i) => row(i * 4 + lane))))} /> },
    offline: { width: 'fill', render: () => <Sample read={() => failed(0)} /> },
    'no-access': { width: 'fill', render: () => <Sample read={() => failed(403)} /> },
    empty: { width: 'fill', render: () => <Sample read={() => ready([])} /> },
    'one-item': { width: 'fill', render: () => <Sample read={(lane) => ready(lane === 0 ? [row(0)] : [])} /> },
    'ten-thousand': { width: 'fill', render: () => <Sample read={(lane) => ready(many(2_500, (i) => row(i * 4 + lane)))} /> },
    'long-name': { width: 'fill', render: () => <Sample title={LONG_NAME} read={(lane) => ready([row(lane, LONG_NAME)])} /> },
    arabic: { width: 'fill', render: () => <Sample read={(lane) => ready([row(lane, ARABIC_NAME)])} /> },
    columns: { width: 'fill', render: () => <Board screen="kit.sample" title="Reach" state={STATE} filters={[]} columns={[{ id: 'find', label: 'Find', count: 12, body: <p>Find</p> }, { id: 'ask', label: 'Ask', count: null, body: <p>Ask</p> }]} /> },
    phone: { width: 'fill', render: () => <Sample read={(lane) => ready(many(3, (i) => row(i * 4 + lane)))} /> },
  },
})
