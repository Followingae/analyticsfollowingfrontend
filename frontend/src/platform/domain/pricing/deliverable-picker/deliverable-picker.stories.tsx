import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { OPTIONS, PACKAGE } from '@/platform/kit/fixtures/domain'
import { DeliverablePicker } from './deliverable-picker'

export default defineStories({
  id: 'domain/pricing/deliverable-picker', layer: 'domain', covers: ['03:deliverable-picker'],
  waived: {
    loading: 'It is drawn from a creator\'s prices that were read. While they are read the sheet around it draws its skeleton.',
  },
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <DeliverablePicker label="Deliverables of Sara Haddad" options={OPTIONS} packages={[PACKAGE]} value={[{ key: 'reel', quantity: 1 }, { key: 'story', quantity: 3 }]} onChange={() => undefined} barter={false} onBarter={() => undefined} /> },
    inline: { width: 'panel', render: () => <DeliverablePicker label="Deliverables of Sara Haddad" options={OPTIONS} packages={[]} value={[{ key: 'reel', quantity: 2 }]} onChange={() => undefined} form="inline" /> },
    text: { render: () => <DeliverablePicker label="Deliverables of Sara Haddad" options={OPTIONS} packages={[]} value={[{ key: 'reel', quantity: 2 }, { key: 'story', quantity: 3 }]} form="text" /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <DeliverablePicker label={LONG_NAME} options={OPTIONS.map((o) => ({ ...o, costCents: NINE_DIGITS * 100, sellCents: NINE_DIGITS * 100 }))} packages={[{ ...PACKAGE, name: LONG_NAME }]} value={[{ key: 'reel', quantity: NINE_DIGITS }]} onChange={() => undefined} /> },
    arabic: { width: 'panel', roles: ['founder'], render: () => <DeliverablePicker label="Deliverables of Sara Haddad" options={OPTIONS} packages={[{ ...PACKAGE, name: ARABIC_NAME }]} value={[{ key: PACKAGE.id, quantity: 1 }]} onChange={() => undefined} /> },
    'no-data': { width: 'panel', roles: ['founder'], render: () => <DeliverablePicker label="Deliverables of Sara Haddad" options={OPTIONS.map((o) => ({ ...o, costCents: null, sellCents: null, priced: false }))} packages={[]} value={[]} onChange={() => undefined} barter={null} unpriced="Needs a sell price first" /> },
    'by-role': { width: 'panel', roles: ['founder', 'talent', 'account', 'view_only'], render: () => <DeliverablePicker label="Deliverables of Sara Haddad" options={OPTIONS} packages={[PACKAGE]} value={[{ key: 'reel', quantity: 1 }]} onChange={() => undefined} /> },
  },
})
