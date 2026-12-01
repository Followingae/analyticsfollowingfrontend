import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { deal } from '@/platform/kit/fixtures/domain'
import { DealCard, DealCardSkeleton } from './deal-card'

export default defineStories({
  id: 'domain/sell/deal-card', layer: 'domain', covers: ['03:deal-card'],
  stories: {
    default: { roles: ['founder', 'sales', 'talent'], render: () => <DealCard deal={deal(0)} href="/work/sales?id=deal_0" /> },
    row: { width: 'fill', roles: ['sales'], render: () => <DealCard deal={deal(1)} form="row" href={null} /> },
    compact: { render: () => <DealCard deal={deal(2)} form="compact" href={null} /> },
    'won-unpaid': { roles: ['founder'], render: () => <DealCard deal={deal(3, { state: 'won', unpaidCents: 1_200_000 })} href={null} dragging /> },
    loading: { render: () => <DealCardSkeleton count={2} /> },
    'long-name': { roles: ['founder'], render: () => <DealCard deal={deal(0, { title: LONG_NAME, brand: { ...BRAND_CO, name: LONG_NAME }, valueCents: NINE_DIGITS * 100, next: { line: LONG_NAME, due: at(-3, '10:00'), late: true } })} href={null} /> },
    arabic: { roles: ['sales'], render: () => <DealCard deal={deal(0, { title: ARABIC_LINE, brand: { ...BRAND_CO, name: ARABIC_NAME } })} href={null} /> },
    'no-data': { roles: ['founder'], render: () => <DealCard deal={deal(0, { state: null, valueCents: null, next: null, owner: null, lastTouch: null })} href={null} /> },
    'by-role': { roles: ['founder', 'sales', 'account', 'talent'], render: () => <DealCard deal={deal(0)} href={null} /> },
  },
})
