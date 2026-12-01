import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, failed, LONG_NAME, many, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { briefDocument } from '@/platform/kit/fixtures/domain'
import type { BriefDocument } from './brief-review.types'
import { BriefReview, BriefReviewSkeleton } from './brief-review'

export default defineStories({
  id: 'shared/briefs/brief-review', layer: 'shared', covers: ['07:brief-review'],
  surfaces: ['brief'],
  stories: {
    default: { width: 'fill', render: () => <BriefReview read={ready(briefDocument())} form="before" onEdit={() => undefined} onRewrite={() => undefined} onSend={() => undefined} onBack={() => undefined} /> },
    sent: { width: 'fill', render: () => <BriefReview read={ready(briefDocument({ state: 'received', missing: [], stops: { brief_sent: at(-5, '16:20'), received: at(-4, '09:40') } }))} form="sent" /> },
    team: { width: 'fill', render: () => <BriefReview read={ready(briefDocument({ state: 'brief_sent', stops: { brief_sent: at(-1, '16:20') } }))} form="team" foot={<span>Start sourcing</span>} /> },
    loading: { width: 'fill', render: () => <BriefReviewSkeleton form="before" sections={4} /> },
    failed: { width: 'fill', render: () => <BriefReview read={failed<BriefDocument>()} form="sent" /> },
    'long-name': { width: 'fill', render: () => <BriefReview read={ready(briefDocument({ name: LONG_NAME, missing: [{ id: 'q1', label: LONG_NAME }], summary: { text: many(8, () => LONG_NAME).join(' '), stale: true }, sections: [{ id: 's1', title: LONG_NAME, items: [{ label: LONG_NAME, value: `${LONG_NAME} ${NINE_DIGITS}` }] }] }))} form="before" onEdit={() => undefined} onRewrite={() => undefined} onSend={() => undefined} onBack={() => undefined} /> },
    arabic: { width: 'fill', render: () => <BriefReview read={ready(briefDocument({ name: ARABIC_NAME, summary: { text: ARABIC_LINE, stale: false } }))} form="before" onEdit={() => undefined} onSend={() => undefined} onBack={() => undefined} /> },
    'no-data': { width: 'fill', render: () => <BriefReview read={ready(briefDocument({ name: null, summary: null, sections: [], files: [], contact: null, missing: [{ id: 'budget', label: 'Budget' }, { id: 'dates', label: 'Dates' }] }))} form="before" onEdit={() => undefined} onSend={() => undefined} onBack={() => undefined} /> },
    phone: { width: 'panel', render: () => <BriefReview read={ready(briefDocument())} form="before" onEdit={() => undefined} onSend={() => undefined} onBack={() => undefined} rewriting="Rewriting" /> },
  },
})
