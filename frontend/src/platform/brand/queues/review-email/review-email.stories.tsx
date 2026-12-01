import { defineStories } from '@/platform/kit/define'
import { reviewEmail } from '@/platform/kit/fixtures/brand'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { MailFrame } from '@/platform/kit/mail-frame'
import type { ReviewEmailMail } from './review-email.types'
import { ReviewEmail } from './review-email'

const frame = (m: ReviewEmailMail) => <MailFrame subject={m.subject} from="team@example.com" to={['noura@example.com']} html={m.html} />

export default defineStories({
  id: 'brand/queues/review-email', layer: 'brand', covers: ['07:review-email'],
  waived: {
    loading: 'An email is given to it whole. There is nothing to wait for.',
    error: 'It reads nothing. An email that was not sent is a line on the client\'s record.',
  },
  stories: {
    default: { width: 'panel', render: () => <ReviewEmail email={reviewEmail()}>{frame}</ReviewEmail> },
    team: { width: 'panel', render: () => <ReviewEmail email={reviewEmail({ from: { is: 'team', signed: 'Your Account Manager', line: 'Two of them are for the opening.' } })}>{frame}</ReviewEmail> },
    'several-campaigns': { width: 'panel', render: () => <ReviewEmail email={reviewEmail({ campaign: null, count: 12 })}>{frame}</ReviewEmail> },
    one: { width: 'panel', render: () => <ReviewEmail email={reviewEmail({ count: 1, pieces: reviewEmail().pieces.slice(0, 1) })}>{frame}</ReviewEmail> },
    'no-window': { width: 'panel', render: () => <ReviewEmail email={reviewEmail({ due: null })}>{frame}</ReviewEmail> },
    'long-name': { width: 'panel', render: () => <ReviewEmail email={reviewEmail({ count: NINE_DIGITS, campaign: LONG_NAME })}>{frame}</ReviewEmail> },
    arabic: { width: 'panel', render: () => <ReviewEmail email={reviewEmail({ campaign: ARABIC_NAME, from: { is: 'team', signed: 'Your Account Manager', line: ARABIC_LINE } })}>{frame}</ReviewEmail> },
    phone: { width: 'panel', render: () => <ReviewEmail email={reviewEmail()}>{frame}</ReviewEmail> },
  },
})
