import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, failed, loading, LONG_NAME, ready, stale } from '@/platform/kit/fixtures/core'
import { ReadState } from './read-state'

const draw = (read: Read<readonly string[]>) => (
    <ReadState read={read} loading={<p>Skeleton</p>} failed={(error) => <p>{error.kind}</p>} empty={{ when: (rows) => rows.length === 0, draw: <p>Nothing</p> }}>
      {(rows, meta) => <p dir="auto">{`${rows.join(', ')}${meta.stale ? ' (shown as it was)' : ''}`}</p>}
    </ReadState>
  )

export default defineStories({
  id: 'core/feedback/read-state', layer: 'core', covers: ['02:read-state'],
  stories: {
    default: { width: 'panel', render: () => draw(ready(['Sara Haddad', 'Omar Khalil'])) },
    loading: { width: 'panel', render: () => draw(loading()) },
    failed: { width: 'panel', render: () => draw(failed()) },
    stale: { width: 'panel', render: () => draw(stale(['Sara Haddad'])) },
    'long-name': { width: 'panel', render: () => draw(ready([LONG_NAME, LONG_NAME])) },
    arabic: { width: 'panel', render: () => draw(ready([ARABIC_NAME])) },
    'no-data': { width: 'panel', render: () => draw(ready([])) },
  },
})
