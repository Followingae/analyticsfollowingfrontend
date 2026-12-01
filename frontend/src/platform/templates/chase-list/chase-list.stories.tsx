import type { RowBase } from '@/platform/core/lists/data-table'
import { useListState, type FilterDef, type ViewDef } from '@/platform/core/lists/list-state'
import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, creatorRef, failed, loading, LONG_NAME, many, ready } from '@/platform/kit/fixtures/core'
import type { GroupDef, Tile } from './chase-list.types'
import { Chase } from './chase-list'
import { ChaseSkeleton } from './chase-list.skeleton'

interface Row extends RowBase { name: string }
const VIEWS: readonly ViewDef[] = [{ id: 'open', label: 'Open', own: false, queue: true }]
const FILTERS: readonly FilterDef[] = [{ key: 'owner', label: 'Owner', kind: 'person' }]
const BLOCKERS: readonly Tile[] = [{ id: 'late', label: 'Late', value: 3, unknown: 'Not counted' }, { id: 'client', label: 'Waiting on the client', value: 5, unknown: 'Not counted' }, { id: 'nobody', label: 'No owner', value: 0, unknown: 'Not counted' }]
const row = (i: number, name = creatorRef(i).name): Row => ({ id: `c${i}`, name })
const groups = (count: number, name?: string): readonly GroupDef<Row>[] => [{ id: 'nobody', label: 'No owner', rows: many(Math.min(count, 2), (i) => row(i, name)) }, { id: 'client', label: 'The client', rows: many(Math.max(count - 2, 0), (i) => row(i + 2, name)) }]
function Sample({ read, title = 'Content to chase' }: { read: Read<readonly GroupDef<Row>[]>; title?: string }) {
    const state = useListState('kit.sample', { views: VIEWS, filters: FILTERS })
    return (
      <Chase screen="kit.sample" title={title} state={state} filters={FILTERS} presets={[{ id: 'mine', label: 'Owner: me', count: 3, set: { owner: 'me' } }]} blockers={BLOCKERS} groups={read} row={(r) => <p dir="auto">{r.name}</p>}
        next={(r) => (r.id === 'c0' ? null : 'remindClient')} menu={['assign', 'snooze']} href={(r) => `/work/content-chase?id=${r.id}`} onVerb={() => undefined} clear={{ line: 'Nothing to chase.' }} />
    )
  }

export default defineStories({
  id: 'templates/chase-list', layer: 'templates', covers: ['05:chase-list-template'],
  stories: {
    default: { width: 'fill', render: () => <Sample read={ready(groups(10))} /> },
    loading: { width: 'fill', render: () => <Sample read={loading()} /> },
    skeleton: { width: 'fill', render: () => <ChaseSkeleton blockers={3} /> },
    error: { width: 'fill', render: () => <Sample read={failed()} /> },
    offline: { width: 'fill', render: () => <Sample read={failed(0)} /> },
    'no-access': { width: 'fill', render: () => <Sample read={failed(403)} /> },
    empty: { width: 'fill', render: () => <Sample read={ready([])} /> },
    'one-item': { width: 'fill', render: () => <Sample read={ready(groups(1))} /> },
    'ten-thousand': { width: 'fill', render: () => <Sample read={ready(groups(10_000))} /> },
    'long-name': { width: 'fill', render: () => <Sample title={LONG_NAME} read={ready(groups(3, LONG_NAME))} /> },
    arabic: { width: 'fill', render: () => <Sample read={ready(groups(3, ARABIC_NAME))} /> },
    phone: { width: 'fill', render: () => <Sample read={ready(groups(10))} /> },
  },
})
