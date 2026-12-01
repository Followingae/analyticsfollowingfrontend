import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, creatorRef, failed, loading, LONG_NAME, many, NINE_DIGITS, ready, ref } from '@/platform/kit/fixtures/core'
import { booking } from '@/platform/state/maps/booking.map'
import type { Fact, TabDef } from './record.types'
import { Record } from './record'
import { RecordSkeleton } from './record.skeleton'

const FACTS: readonly Fact[] = [{ label: 'Client', value: 'Brand Co' }, { label: 'Owner', value: 'Omar Khalil' }, { label: 'Posting', value: 'Thu 3 Dec' }, { label: 'Deliverables', value: '2 reels' }]
const TABS: readonly TabDef[] = [
    { id: 'overview', label: 'Overview', shown: true, body: () => <p>Overview</p> }, { id: 'content', label: 'Content', count: 3, shown: true, body: () => <p>Content</p> },
    { id: 'money', label: 'Money', shown: false, body: () => <p>Not theirs</p> }, { id: 'board', label: 'Board', shown: true, full: true, body: () => <p>Board</p> },
  ]
const record = (read: Read<unknown>, tabs: readonly TabDef[] = TABS, name = 'Sara Haddad') => (
    <Record entity={ref('booking', name, { parent: 'campaign_summer_launch' })} read={read} mark={<p>Mark</p>} map={booking} state="contracted" facts={FACTS} onVerb={() => undefined}
      secondary={{ verb: 'assign', run: () => undefined }} more={[{ verb: 'releaseBooking', run: () => undefined }]} tabs={tabs} tabsIn="query" rail={{ facts: FACTS, people: <p>People</p> }} back={{ label: 'Summer Launch', href: '/work/campaigns/c1' }} />
  )

export default defineStories({
  id: 'templates/record', layer: 'templates', covers: ['05:record-template'],
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', render: () => record(ready({})) },
    loading: { width: 'fill', render: () => record(loading()) },
    skeleton: { width: 'fill', render: () => <RecordSkeleton tabs={3} rail /> },
    error: { width: 'fill', render: () => record(failed()) },
    offline: { width: 'fill', render: () => record(failed(0)) },
    'no-access': { width: 'fill', render: () => record(failed(403)) },
    missing: { width: 'fill', render: () => record(failed(404)) },
    empty: { width: 'fill', render: () => record(ready({}), [{ id: 'overview', label: 'Overview', shown: true, body: () => null }]) },
    'one-item': { width: 'fill', render: () => record(ready({}), TABS.slice(0, 1)) },
    'ten-thousand': { width: 'fill', render: () => record(ready({}), [{ id: 'content', label: 'Content', count: 10_000, shown: true, body: () => <ul>{many(10_000, (i) => <li key={i}>{creatorRef(i).name}</li>)}</ul> }]) },
    'long-name': { width: 'fill', render: () => record(ready({}), TABS.map((t) => ({ ...t, label: LONG_NAME, count: NINE_DIGITS })), LONG_NAME) },
    arabic: { width: 'fill', render: () => record(ready({}), TABS, ARABIC_NAME) },
    phone: { width: 'fill', render: () => record(ready({})) },
  },
})
