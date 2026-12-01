import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { RATE_GUIDE } from '@/platform/kit/fixtures/domain'
import type { RateGuideData } from './rate-guide.types'
import { RateGuide, RateGuideSkeleton } from './rate-guide'

export default defineStories({
  id: 'domain/pricing/rate-guide', layer: 'domain', covers: ['03:rate-guide'],
  waived: {
    arabic: 'It draws amounts, a band and a category of ours. A creator\'s name inside it is drawn by the creator card.',
  },
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent'], render: () => <RateGuide read={ready<RateGuideData | null>(RATE_GUIDE)} marker={{ costCents: 180_000, sellCents: 260_000 }} onOpen={() => undefined} /> },
    popover: { width: 'panel', roles: ['talent'], render: () => <RateGuide read={ready<RateGuideData | null>(RATE_GUIDE)} form="popover" /> },
    loading: { width: 'panel', render: () => <RateGuideSkeleton /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <RateGuide read={ready<RateGuideData | null>({ ...RATE_GUIDE, category: LONG_NAME, cost: { points: [NINE_DIGITS, NINE_DIGITS * 2, NINE_DIGITS * 3], median: NINE_DIGITS * 2, creators: NINE_DIGITS, nearest: [] } })} /> },
    'no-data': { width: 'panel', roles: ['founder'], render: () => <RateGuide read={ready<RateGuideData | null>({ ...RATE_GUIDE, cost: { points: [150_000, 160_000], median: 155_000, creators: 2, nearest: [] }, sell: null })} /> },
    'by-role': { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <RateGuide read={ready<RateGuideData | null>(RATE_GUIDE)} marker={{ costCents: 180_000 }} /> },
  },
})
