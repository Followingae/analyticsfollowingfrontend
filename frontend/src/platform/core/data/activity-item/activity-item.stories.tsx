import { defineStories } from '@/platform/kit/define'
import { at, fromNow } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LINA, LONG_NAME, SARA, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { ActivityItem, ActivityItemSkeleton } from './activity-item'

export default defineStories({
  id: 'core/data/activity-item', layer: 'core', covers: ['02:activity-item'],
  waived: {
    'no-data': 'A line without a sentence does not exist: the server sends none.',
  },
  stories: {
    default: { width: 'panel', render: () => <ActivityItem id="a1" actor={LINA} parts={[LINA, ' priced three creators on ', SUMMER_LAUNCH]} at={fromNow(-4)} unread href="/work/proposals/p1" /> },
    system: { width: 'panel', render: () => <ActivityItem id="a2" actor={null} icon="timer" parts={['The review window of ', SUMMER_LAUNCH, ' closed']} at={at(-1, '16:10')} unread={false} href={null} /> },
    loading: { width: 'panel', render: () => <ActivityItemSkeleton count={3} /> },
    'long-name': { width: 'panel', render: () => <ActivityItem id="a3" actor={{ ...SARA, name: LONG_NAME }} parts={[{ ...SARA, name: LONG_NAME }, ' priced three creators on ', { ...SUMMER_LAUNCH, name: LONG_NAME }]} at={fromNow(-4)} unread href="/work/proposals/p1" /> },
    arabic: { width: 'panel', render: () => <ActivityItem id="a4" actor={{ ...SARA, name: ARABIC_NAME }} parts={[{ ...SARA, name: ARABIC_NAME }, ' joined ', SUMMER_LAUNCH]} at={fromNow(-4)} unread={false} href="/work/campaigns/c1" /> },
  },
})
