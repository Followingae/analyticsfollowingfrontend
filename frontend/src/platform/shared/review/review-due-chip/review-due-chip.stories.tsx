import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { reviewWindow } from '@/platform/kit/fixtures/domain'
import { ReviewDueChip } from './review-due-chip'

export default defineStories({
  id: 'shared/review/review-due-chip', layer: 'shared', covers: ['07:review-due-chip'],
  waived: {
    loading: 'It is drawn from an item that was read. While that is read the card around it draws its skeleton.',
    arabic: 'It says a day and a time in our own words, which are written in English.',
  },
  stories: {
    default: { render: () => <ReviewDueChip window={reviewWindow()} /> },
    today: { render: () => <ReviewDueChip window={reviewWindow({ phase: 'today', passed: 2 })} /> },
    'late-brand': { render: () => <ReviewDueChip window={reviewWindow({ phase: 'past', passed: 3, lateBy: 2 })} /> },
    'late-team': { render: () => <ReviewDueChip window={reviewWindow({ phase: 'past', passed: 3, lateBy: 2 })} side="team" creatorClock="paused" /> },
    paused: { render: () => <ReviewDueChip window={reviewWindow({ phase: 'paused', paused: { by: null, why: null } })} form="text" /> },
    'long-name': { render: () => <ReviewDueChip window={reviewWindow({ phase: 'past', passed: 10, days: 10, lateBy: NINE_DIGITS })} side="team" creatorClock="paused" /> },
    'no-data': { render: () => <ReviewDueChip window={null} /> },
    phone: { render: () => <ReviewDueChip window={reviewWindow({ phase: 'tomorrow', passed: 1 })} form="on-photo" /> },
  },
})
