import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { listFailed, listOf, LONG_NAME, NINE_DIGITS, OMAR, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { PRICE_CHANGES } from '@/platform/kit/fixtures/domain'
import type { PriceChange } from './price-history.types'
import { PriceHistory, PriceHistorySkeleton } from './price-history'

export default defineStories({
  id: 'domain/pricing/price-history', layer: 'domain', covers: ['03:price-history'],
  surfaces: ['review'],
  waived: {
    arabic: 'A change of a price holds amounts and words of ours. A person\'s name in it is drawn by the core face and link.',
  },
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <PriceHistory label="Price history of Sara Haddad" list={listOf(PRICE_CHANGES)} only={null} onOnly={() => undefined} /> },
    last: { width: 'panel', roles: ['founder'], render: () => <PriceHistory label="Price history of Sara Haddad" list={listOf(PRICE_CHANGES.slice(0, 3), 12)} form="last" /> },
    loading: { width: 'panel', render: () => <PriceHistorySkeleton lines={3} /> },
    failed: { width: 'panel', render: () => <PriceHistory label="Price history of Sara Haddad" list={listFailed<PriceChange>()} /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <PriceHistory label={LONG_NAME} list={listOf<PriceChange>([{ id: 'h1', at: at(-400, '09:00'), by: { ...OMAR, name: LONG_NAME }, deliverable: 'reel', change: { label: LONG_NAME, from: { cents: NINE_DIGITS * 100, side: 'sell' }, to: { cents: NINE_DIGITS * 200, side: 'sell' } }, source: 'proposal', from: { ...SUMMER_LAUNCH, name: LONG_NAME }, decision: 'approved' }])} /> },
    'no-data': { width: 'panel', render: () => <PriceHistory label="Price history of Sara Haddad" list={listOf<PriceChange>([])} /> },
    'by-role': { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <PriceHistory label="Price history of Sara Haddad" list={listOf(PRICE_CHANGES)} form="deliverable" only="reel" /> },
  },
})
