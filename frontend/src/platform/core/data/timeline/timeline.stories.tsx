import { defineStories } from '@/platform/kit/define'
import { at, fromNow } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS, OMAR, SARA } from '@/platform/kit/fixtures/core'
import type { TimelineEntry } from './timeline.types'
import { Timeline, TimelineSkeleton } from './timeline'

const ENTRIES: readonly TimelineEntry[] = [
    { id: 'e3', at: fromNow(-4), source: 'platform', actor: OMAR, title: 'Sent the proposal', significant: true, ref: BRAND_CO, state: { map: 'proposal', value: 'sent' } },
    { id: 'e2', at: at(-1, '16:10'), source: 'whatsapp', actor: 'creator', title: 'Asked to move the shoot to Thursday', typed: true, line: 'The visit moved to Thu 17:00' },
    { id: 'e1', at: at(-6, '09:30'), source: 'email', actor: null, title: 'Agreement filed', changes: [{ label: 'Stage', from: { state: 'rate_agreed', map: 'booking' }, to: { state: 'contracted', map: 'booking' } }] },
  ]

export default defineStories({
  id: 'core/data/timeline', layer: 'core', covers: ['02:timeline'],
  surfaces: ['review'],
  stories: {
    default: { width: 'panel', render: () => <Timeline label="Activity of Summer Launch" entries={ENTRIES} earlier={{ count: 48, loading: false, onLoad: () => undefined }} /> },
    loading: { width: 'panel', render: () => <TimelineSkeleton entries={3} /> },
    compact: { width: 'panel', render: () => <Timeline label="Activity of Summer Launch" entries={ENTRIES} form="compact" href="/work/campaigns/c1/activity" /> },
    'long-name': { width: 'panel', render: () => <Timeline label={LONG_NAME} entries={[{ id: 'e1', at: fromNow(-4), source: 'platform', actor: { ...SARA, name: LONG_NAME }, title: LONG_NAME, line: `${LONG_NAME} ${NINE_DIGITS}` }]} /> },
    arabic: { width: 'panel', render: () => <Timeline label="Activity" entries={[{ id: 'e1', at: fromNow(-4), source: 'whatsapp', actor: { ...SARA, name: ARABIC_NAME }, title: ARABIC_LINE, typed: true }]} /> },
    'no-data': { width: 'panel', render: () => <Timeline label="Activity of Summer Launch" entries={[]} /> },
  },
})
