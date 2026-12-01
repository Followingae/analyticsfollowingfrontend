import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { fromNow } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, creatorRef, failed, loading, LONG_NAME, many, NINE_DIGITS, PEOPLE, ready, ref } from '@/platform/kit/fixtures/core'
import { proposal } from '@/platform/state/maps/proposal.map'
import { Workspace } from './workspace'
import { WorkspaceSkeleton } from './workspace.skeleton'

const STAGES = [{ id: 'pick', label: 'Pick creators', href: '/work/proposals/p1/build', on: true }, { id: 'price', label: 'Price', href: '/work/proposals/p1/build/price', on: false }]
const workspace = (read: Read<unknown>, rows: readonly string[], name = 'Summer Launch') => (
    <Workspace head={{ entity: ref('proposal', name), read, mark: <p>Mark</p>, map: proposal, state: 'draft', onVerb: () => undefined, back: { label: 'Proposals', href: '/work/proposals' } }} stages={STAGES}
      picker={<p>Picker</p>} canvas={<ul>{rows.map((r, i) => <li key={i} dir="auto">{r}</li>)}</ul>} totals={<p>Totals</p>} savedAt={fromNow(-1)} />
  )

export default defineStories({
  id: 'templates/workspace', layer: 'templates', covers: ['05:workspace-template'],
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', render: () => workspace(ready({}), PEOPLE.map((p) => p.name)) },
    loading: { width: 'fill', render: () => workspace(loading(), []) },
    skeleton: { width: 'fill', render: () => <WorkspaceSkeleton stages={2} /> },
    error: { width: 'fill', render: () => workspace(failed(), []) },
    offline: { width: 'fill', render: () => workspace(failed(0), []) },
    'no-access': { width: 'fill', render: () => workspace(failed(403), []) },
    empty: { width: 'fill', render: () => workspace(ready({}), []) },
    'one-item': { width: 'fill', render: () => workspace(ready({}), ['Sara Haddad']) },
    'ten-thousand': { width: 'fill', render: () => workspace(ready({}), many(10_000, (i) => creatorRef(i).name)) },
    'long-name': { width: 'fill', render: () => workspace(ready({}), [LONG_NAME, `${LONG_NAME} ${NINE_DIGITS}`], LONG_NAME) },
    arabic: { width: 'fill', render: () => workspace(ready({}), [ARABIC_NAME], ARABIC_NAME) },
    phone: { width: 'fill', render: () => workspace(ready({}), PEOPLE.map((p) => p.name)) },
  },
})
