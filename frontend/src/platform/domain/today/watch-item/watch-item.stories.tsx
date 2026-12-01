import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME, ref, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { WatchItem, WatchItemSkeleton } from './watch-item'

export default defineStories({
  id: 'domain/today/watch-item', layer: 'domain', covers: ['03:watch-item'],
  surfaces: ['review'],
  waived: {
    'by-role': 'Every role reads the same line of what they follow. It holds no amount.',
  },
  stories: {
    default: { width: 'panel', render: () => <WatchItem item={{ id: 'w1', ref: SUMMER_LAUNCH, state: { map: 'campaign', value: 'delivering' }, owner: 'talent', since: at(-2, '10:00'), stuck: false }} href="/work/campaigns/campaign_summer_launch" onUnwatch={() => undefined} /> },
    stuck: { width: 'panel', render: () => <WatchItem item={{ id: 'w2', ref: ref('proposal', 'Summer Launch proposal'), state: { map: 'proposal', value: 'sent' }, owner: 'client', since: at(-9, '10:00'), stuck: true }} href="/work/proposals/p1" /> },
    compact: { width: 'panel', render: () => <WatchItem item={{ id: 'w3', ref: SUMMER_LAUNCH, state: { map: 'campaign', value: 'booking' }, owner: 'account', since: at(0, '09:00'), stuck: false }} form="compact" href={null} /> },
    loading: { width: 'panel', render: () => <WatchItemSkeleton count={3} /> },
    'long-name': { width: 'panel', render: () => <WatchItem item={{ id: 'w4', ref: { ...SUMMER_LAUNCH, name: LONG_NAME }, state: { map: 'campaign', value: 'delivering' }, owner: 'campaign_manager', since: at(-400, '10:00'), stuck: true }} href={null} /> },
    arabic: { width: 'panel', render: () => <WatchItem item={{ id: 'w5', ref: { ...SUMMER_LAUNCH, name: ARABIC_NAME }, state: { map: 'campaign', value: 'delivering' }, owner: 'talent', since: at(-2, '10:00'), stuck: false }} href={null} /> },
    'no-data': { width: 'panel', render: () => <WatchItem item={{ id: 'w6', ref: SUMMER_LAUNCH, state: { map: 'campaign', value: null }, owner: null, since: null, stuck: false }} href={null} /> },
  },
})
