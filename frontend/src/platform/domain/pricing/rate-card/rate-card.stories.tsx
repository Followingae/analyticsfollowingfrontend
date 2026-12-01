import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { RATES } from '@/platform/kit/fixtures/domain'
import type { RateSheet } from './rate-card.types'
import { RateCard, RateCardSkeleton } from './rate-card'

export default defineStories({
  id: 'domain/pricing/rate-card', layer: 'domain', covers: ['03:rate-card'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <RateCard read={ready<RateSheet | null>(RATES)} onEdit={() => undefined} /> },
    summary: { width: 'panel', roles: ['account'], render: () => <RateCard read={ready<RateSheet | null>(RATES)} form="summary" /> },
    single: { width: 'panel', roles: ['talent'], render: () => <RateCard read={ready<RateSheet | null>(RATES)} form="single" deliverable="reel" /> },
    loading: { width: 'fill', render: () => <RateCardSkeleton /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <RateCard read={ready<RateSheet | null>({ ...RATES, lines: [{ deliverable: 'reel', platform: 'instagram', asked: null, costCents: NINE_DIGITS * 100, sellCents: NINE_DIGITS * 100, target: 35 }], packages: [{ id: 'p1', name: LONG_NAME, includes: [{ key: 'story', quantity: 3 }], costCents: NINE_DIGITS * 100, sellCents: NINE_DIGITS * 100 }] })} /> },
    arabic: { width: 'fill', roles: ['founder'], render: () => <RateCard read={ready<RateSheet | null>({ ...RATES, barter: { open: true, note: ARABIC_LINE } })} /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <RateCard read={ready<RateSheet | null>(null)} /> },
    'by-role': { width: 'fill', roles: ['founder', 'talent', 'account', 'view_only'], render: () => <RateCard read={ready<RateSheet | null>(RATES)} /> },
  },
})
