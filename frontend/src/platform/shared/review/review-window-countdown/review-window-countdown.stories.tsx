import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { reviewWindow } from '@/platform/kit/fixtures/domain'
import { ReviewWindowCountdown } from './review-window-countdown'

export default defineStories({
  id: 'shared/review/review-window-countdown', layer: 'shared', covers: ['07:review-window-countdown'],
  waived: {
    loading: 'It is drawn from an item that was read. While that is read the panel around it draws its skeleton.',
    arabic: 'It says days and times in our own words, which are written in English.',
  },
  stories: {
    default: { width: 'panel', render: () => <ReviewWindowCountdown window={reviewWindow()} /> },
    today: { width: 'panel', render: () => <ReviewWindowCountdown window={reviewWindow({ phase: 'today', passed: 2 })} /> },
    past: { width: 'panel', render: () => <ReviewWindowCountdown window={reviewWindow({ phase: 'past', passed: 3, lateBy: 2 })} side="team" /> },
    paused: { width: 'panel', render: () => <ReviewWindowCountdown window={reviewWindow({ phase: 'paused', paused: { by: 'account', why: 'The client asked for a week.' } })} side="team" /> },
    compact: { width: 'panel', render: () => <ReviewWindowCountdown window={reviewWindow({ phase: 'today', passed: 2 })} form="compact" /> },
    'long-name': { width: 'panel', render: () => <ReviewWindowCountdown window={reviewWindow({ days: 10, passed: 4, skipped: [{ name: LONG_NAME, before: 5 }], paused: { by: 'account', why: LONG_NAME }, phase: 'paused' })} side="team" /> },
    'no-data': { width: 'panel', render: () => <ReviewWindowCountdown window={null} /> },
    phone: { width: 'panel', render: () => <ReviewWindowCountdown window={reviewWindow()} form="preview" /> },
  },
})
