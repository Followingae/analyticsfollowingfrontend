import type { RowBase } from '@/platform/core/lists/data-table'
import { useListState, type FilterDef, type ViewDef } from '@/platform/core/lists/list-state'
import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { fromNow } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, creatorRef, failed, loading, LONG_NAME, many, ready } from '@/platform/kit/fixtures/core'
import type { GroupDef } from './decide-queue.types'
import { Decide } from './decide-queue'
import { DecideSkeleton } from './decide-queue.skeleton'

interface Row extends RowBase { name: string }
const VIEWS: readonly ViewDef[] = [{ id: 'waiting', label: 'Waiting', own: false, queue: true }]
const FILTERS: readonly FilterDef[] = [{ key: 'kind', label: 'Kind', kind: 'choice', options: [{ value: 'price', label: 'Prices' }] }]
const row = (i: number, name = creatorRef(i).name): Row => ({ id: `d${i}`, name })
const groups = (count: number, name?: string): readonly GroupDef<Row>[] => [{ id: 'prices', label: 'Prices', rows: many(count, (i) => row(i, name)), batch: { verb: 'approveMany', run: () => undefined } }]
function Sample({ read, title = 'Decisions' }: { read: Read<readonly GroupDef<Row>[]>; title?: string }) {
    const state = useListState('kit.sample', { views: VIEWS, filters: FILTERS })
    return (
      <Decide screen="kit.sample" title={title} state={state} filters={FILTERS} groups={read} item={(r) => <p dir="auto">{r.name}</p>} card={(r) => <p dir="auto">{r.name}</p>} verbs={() => ['approve', 'sendBack', 'reject']}
        href={(r) => `/work/decisions?id=${r.id}`} onVerb={() => undefined} note={(_r, verb) => (verb === 'approve' ? null : { label: 'Why', required: true })} checkedAt={fromNow(-2)} clear={{ line: 'No decisions waiting.' }} />
    )
  }

export default defineStories({
  id: 'templates/decide-queue', layer: 'templates', covers: ['05:decide-queue-template'],
  stories: {
    default: { width: 'fill', render: () => <Sample read={ready(groups(8))} /> },
    loading: { width: 'fill', render: () => <Sample read={loading()} /> },
    skeleton: { width: 'fill', render: () => <DecideSkeleton media /> },
    error: { width: 'fill', render: () => <Sample read={failed()} /> },
    offline: { width: 'fill', render: () => <Sample read={failed(0)} /> },
    'no-access': { width: 'fill', render: () => <Sample read={failed(403)} /> },
    empty: { width: 'fill', render: () => <Sample read={ready([])} /> },
    'one-item': { width: 'fill', render: () => <Sample read={ready(groups(1))} /> },
    'ten-thousand': { width: 'fill', render: () => <Sample read={ready(groups(10_000))} /> },
    'long-name': { width: 'fill', render: () => <Sample title={LONG_NAME} read={ready(groups(3, LONG_NAME))} /> },
    arabic: { width: 'fill', render: () => <Sample read={ready(groups(3, ARABIC_NAME))} /> },
    phone: { width: 'fill', render: () => <Sample read={ready(groups(8))} /> },
  },
})
