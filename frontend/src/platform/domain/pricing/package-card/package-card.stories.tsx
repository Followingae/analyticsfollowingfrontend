import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { PACKAGE } from '@/platform/kit/fixtures/domain'
import { PackageCard } from './package-card'

export default defineStories({
  id: 'domain/pricing/package-card', layer: 'domain', covers: ['03:package-card'],
  waived: {
    loading: 'A package is drawn from prices that were read. While they are read the editor draws its skeleton.',
  },
  stories: {
    default: { roles: ['founder', 'talent', 'account'], render: () => <PackageCard pack={PACKAGE} /> },
    choosable: { roles: ['account'], render: () => <PackageCard pack={PACKAGE} form="choosable" chosen onChoose={() => undefined} /> },
    editable: { roles: ['founder'], render: () => <PackageCard pack={PACKAGE} form="editable" onChange={() => undefined} onRemove={() => undefined} /> },
    'long-name': { roles: ['founder'], render: () => <PackageCard pack={{ ...PACKAGE, name: LONG_NAME, costCents: NINE_DIGITS * 100, sellCents: NINE_DIGITS * 100, note: LONG_NAME }} /> },
    arabic: { roles: ['founder'], render: () => <PackageCard pack={{ ...PACKAGE, name: ARABIC_NAME, note: ARABIC_LINE }} /> },
    'no-data': { roles: ['founder'], render: () => <PackageCard pack={{ id: 'p1', name: 'Launch pack', includes: [], costCents: null, sellCents: null }} /> },
    'by-role': { roles: ['founder', 'talent', 'account', 'view_only'], render: () => <PackageCard pack={PACKAGE} form="choosable" onChoose={() => undefined} /> },
  },
})
