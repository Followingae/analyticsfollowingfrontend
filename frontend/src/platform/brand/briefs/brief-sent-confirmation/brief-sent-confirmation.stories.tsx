import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, LONG_NAME } from '@/platform/kit/fixtures/core'
import { BriefSentConfirmation } from './brief-sent-confirmation'

const P = { sentAt: at(0, '14:05'), state: 'brief_sent', stops: { brief_sent: at(0, '14:05') } }
const WAYS = { briefsHref: '/briefs', homeHref: '/dashboard' }

export default defineStories({
  id: 'brand/briefs/brief-sent-confirmation', layer: 'brand', covers: ['07:brief-sent-confirmation'],
  surfaces: ['brief'],
  do: ['Replaces Done of components/brief/BriefFlow.tsx.'],
  dont: ['No confetti and no picture.'],
  waived: {
    loading: 'It is drawn from an answer that is here already.',
    error: 'A send that failed stays on the review of the brief, which says so.',
  },
  stories: {
    default: { width: 'fill', render: () => <BriefSentConfirmation {...P} {...WAYS} name="Summer Launch" /> },
    link: { width: 'fill', render: () => <BriefSentConfirmation {...P} name="Summer Launch" form="link" manager={{ name: 'Omar Khalil', image: null }} /> },
    'link-team': { width: 'fill', render: () => <BriefSentConfirmation {...P} name="Summer Launch" form="link" manager={null} /> },
    'no-name': { width: 'fill', render: () => <BriefSentConfirmation {...P} {...WAYS} name={null} /> },
    'long-name': { width: 'fill', render: () => <BriefSentConfirmation {...P} {...WAYS} name={LONG_NAME} /> },
    arabic: { width: 'fill', render: () => <BriefSentConfirmation {...P} {...WAYS} name={ARABIC_LINE} /> },
    phone: { width: 'fill', render: () => <BriefSentConfirmation {...P} {...WAYS} name="Summer Launch" /> },
  },
})
