import { defineStories } from '@/platform/kit/define'
import { NEXT } from '@/platform/kit/fixtures/brand'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { ReviewEmptyCaughtUp } from './review-empty-caught-up'

const BACK = { label: 'Back to Review', href: '/review' }

export default defineStories({
  id: 'brand/queues/review-empty-caught-up', layer: 'brand', covers: ['07:review-empty-caught-up'],
  surfaces: ['review'],
  dont: ['Never on a home, never in a filtered list, never with a picture.'],
  waived: {
    loading: 'It is drawn only after a read that succeeded. Until then the queue draws its skeleton.',
    error: 'A queue that could not be read is never called clear. The list draws the error.',
  },
  stories: {
    default: { width: 'panel', render: () => <ReviewEmptyCaughtUp next={NEXT} checkedAt={at(0, '14:05')} /> },
    'nothing-known': { width: 'panel', render: () => <ReviewEmptyCaughtUp next={null} checkedAt={at(0, '14:05')} /> },
    room: { width: 'panel', render: () => <ReviewEmptyCaughtUp form="room" next={NEXT} checkedAt={at(0, '14:05')} back={BACK} /> },
    onward: { width: 'panel', render: () => <ReviewEmptyCaughtUp form="room" next={null} checkedAt={null} back={BACK} onward={{ label: 'Continue to other campaigns', href: '/review' }} /> },
    'long-name': { width: 'panel', render: () => <ReviewEmptyCaughtUp next={{ ...NEXT, count: NINE_DIGITS, campaign: LONG_NAME }} checkedAt={at(0, '14:05')} /> },
    arabic: { width: 'panel', render: () => <ReviewEmptyCaughtUp next={{ ...NEXT, campaign: ARABIC_NAME }} checkedAt={at(0, '14:05')} /> },
    phone: { width: 'panel', render: () => <ReviewEmptyCaughtUp form="room" next={NEXT} checkedAt={at(0, '14:05')} back={BACK} /> },
  },
})
