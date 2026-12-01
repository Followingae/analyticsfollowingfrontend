import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { at, NOW } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { OVERDUE, overdueGroup, teammate } from '@/platform/kit/fixtures/messaging'
import type { OverduePage } from './overdue-by-owner.types'
import { OverdueByOwner, OverdueByOwnerSkeleton, OverdueGroupHead } from './overdue-by-owner'

const late = (read: Read<OverduePage>) => <OverdueByOwner read={read} scope="team" href={(e) => `/work/log/${e.number}`} onOpen={() => undefined} onVerb={() => undefined} onGroup={() => undefined} />

export default defineStories({
  id: 'messaging/log/overdue-by-owner', layer: 'messaging', covers: ['04:overdue-by-owner'],
  surfaces: ['review'],
  do: ['Replaces the counts of unclaimed and late requests, and the request lines of the chasing page.'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'account'], render: () => late(ready(OVERDUE)) },
    away: { width: 'fill', roles: ['founder'], render: () => late(ready({ ...OVERDUE, groups: [overdueGroup(1, { owner: teammate(1, { away: true, cover: 'Lina Aziz' }), cover: teammate(2) })] })) },
    nudged: { width: 'fill', roles: ['founder'], render: () => late(ready({ ...OVERDUE, groups: [overdueGroup(1, { nudged_at: at(0, '10:20') })] })) },
    head: { width: 'panel', render: () => <OverdueGroupHead group={overdueGroup(1)} action={<span>Nudge</span>} open={false} onOpen={() => undefined} /> },
    clear: { width: 'fill', roles: ['founder'], render: () => late(ready({ groups: [], total: 0, as_of: NOW })) },
    loading: { width: 'fill', render: () => <OverdueByOwnerSkeleton groups={2} /> },
    failed: { width: 'fill', roles: ['founder'], render: () => late(failed<OverduePage>()) },
    'long-name': { width: 'fill', roles: ['founder'], render: () => late(ready({ ...OVERDUE, groups: [overdueGroup(1, { owner: teammate(0, { name: LONG_NAME }), n: NINE_DIGITS })] })) },
    arabic: { width: 'fill', roles: ['founder'], render: () => late(ready({ ...OVERDUE, groups: [overdueGroup(1, { owner: teammate(0, { name: ARABIC_NAME }) })] })) },
    'no-data': { width: 'fill', roles: ['founder'], render: () => late(ready({ ...OVERDUE, groups: [overdueGroup(0, { owner: null, oldest_late_at: null, nudged_at: null, cover: null })] })) },
  },
})
