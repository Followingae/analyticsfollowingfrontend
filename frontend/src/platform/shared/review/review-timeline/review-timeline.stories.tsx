import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, LONG_NAME, OMAR } from '@/platform/kit/fixtures/core'
import { EVENTS, pin } from '@/platform/kit/fixtures/domain'
import { ReviewTimeline, ReviewTimelineSkeleton } from './review-timeline'

export default defineStories({
  id: 'shared/review/review-timeline', layer: 'shared', covers: ['07:review-timeline'],
  surfaces: ['review'],
  stories: {
    default: { width: 'panel', render: () => <ReviewTimeline label="History of Reel 1 of 2" events={EVENTS} form="short" onAll={() => undefined} /> },
    team: { width: 'panel', render: () => <ReviewTimeline label="History of Reel 1 of 2" events={EVENTS} form="full" side="team" /> },
    loading: { width: 'panel', render: () => <ReviewTimelineSkeleton events={3} /> },
    'long-name': { width: 'panel', render: () => <ReviewTimeline label={LONG_NAME} events={[{ id: 'e1', at: at(-2, '11:20'), what: 'changes_asked', actor: { ...OMAR, name: LONG_NAME }, note: `${LONG_NAME} ${LONG_NAME}`, pins: [pin(0, { note: LONG_NAME })] }]} form="full" /> },
    arabic: { width: 'panel', render: () => <ReviewTimeline label="History of Reel 1 of 2" events={[{ id: 'e1', at: at(-2, '11:20'), what: 'changes_asked', actor: 'client', note: ARABIC_LINE }]} form="full" /> },
    'no-data': { width: 'panel', render: () => <ReviewTimeline label="History of Reel 1 of 2" events={[]} /> },
    phone: { width: 'panel', render: () => <ReviewTimeline label="History of Reel 1 of 2" events={EVENTS.slice(0, 3)} form="short" onAll={() => undefined} /> },
  },
})
