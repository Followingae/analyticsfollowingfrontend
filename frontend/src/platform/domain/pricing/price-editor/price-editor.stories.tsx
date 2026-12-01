import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { priceSheet } from '@/platform/kit/fixtures/domain'
import type { PriceSheet } from './price-editor.types'
import { PriceEditor, PriceEditorSkeleton } from './price-editor'

export default defineStories({
  id: 'domain/pricing/price-editor', layer: 'domain', covers: ['03:price-editor'],
  density: true,
  do: ['Replaces the Rates tab of the creator database and the pricing column of the review page.'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <PriceEditor read={ready(priceSheet())} onSave={async () => 'done'} focus="reel" onFocus={() => undefined} /> },
    focused: { width: 'fill', roles: ['talent'], render: () => <PriceEditor read={ready(priceSheet())} form="focused" focus="reel" onSave={async () => 'submitted'} guide={<span>Rate guide</span>} /> },
    compact: { width: 'panel', roles: ['founder'], render: () => <PriceEditor read={ready(priceSheet())} form="compact" proposed={[{ deliverable: 'reel', platform: 'instagram', asked: null, costCents: 200_000, sellCents: 260_000 }]} /> },
    loading: { width: 'fill', render: () => <PriceEditorSkeleton rows={5} /> },
    failed: { width: 'fill', render: () => <PriceEditor read={failed<PriceSheet>()} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <PriceEditor read={ready(priceSheet({ lines: [{ deliverable: 'reel', platform: 'instagram', asked: { amount: NINE_DIGITS * 100, currency: 'QAR', rate: 1.01, rateAt: null, cents: NINE_DIGITS * 100 }, costCents: NINE_DIGITS * 100, sellCents: NINE_DIGITS * 100 }], packages: [{ id: 'p1', name: LONG_NAME, includes: [{ key: 'reel', quantity: 1 }], costCents: NINE_DIGITS * 100, sellCents: NINE_DIGITS * 100 }] }))} onSave={async () => 'done'} /> },
    arabic: { width: 'fill', roles: ['founder'], render: () => <PriceEditor read={ready(priceSheet({ packages: [{ id: 'p1', name: ARABIC_NAME, includes: [{ key: 'reel', quantity: 1 }], costCents: 300_000, sellCents: 420_000, note: ARABIC_LINE }] }))} onSave={async () => 'done'} /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <PriceEditor read={ready(priceSheet({ margin: null, target: null, lines: [{ deliverable: 'reel', platform: 'instagram', asked: null, costCents: null, sellCents: null }], packages: [] }))} onSave={async () => 'done'} /> },
    'by-role': { width: 'fill', roles: ['founder', 'cofounder', 'talent', 'account', 'sales', 'view_only'], render: () => <PriceEditor read={ready(priceSheet())} onSave={async () => 'done'} /> },
  },
})
