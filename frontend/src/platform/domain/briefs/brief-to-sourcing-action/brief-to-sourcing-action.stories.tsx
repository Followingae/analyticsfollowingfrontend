import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS, ref } from '@/platform/kit/fixtures/core'
import { BRIEF_REF } from '@/platform/kit/fixtures/domain'
import { BriefToSourcingAction } from './brief-to-sourcing-action'

export default defineStories({
  id: 'domain/briefs/brief-to-sourcing-action', layer: 'domain', covers: ['07:brief-to-sourcing-action'],
  waived: {
    loading: 'It is drawn from a brief that was read. While it starts, its button says so.',
  },
  stories: {
    default: { roles: ['founder', 'account', 'talent'], render: () => <BriefToSourcingAction brief={BRIEF_REF} client={BRAND_CO} row={{ can: { 'sourcing.start': 'do' } }} round={null} onStart={() => undefined} /> },
    open: { width: 'panel', render: () => <BriefToSourcingAction brief={BRIEF_REF} client={BRAND_CO} round={{ ref: ref('client_list', 'Summer Launch round'), href: '/work/creators/client-lists/l1', found: 12, priced: 4 }} onStart={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <BriefToSourcingAction brief={{ ...BRIEF_REF, name: LONG_NAME }} client={BRAND_CO} round={{ ref: ref('client_list', LONG_NAME), href: '/work/creators/client-lists/l1', found: NINE_DIGITS, priced: NINE_DIGITS }} onStart={() => undefined} /> },
    arabic: { width: 'panel', render: () => <BriefToSourcingAction brief={BRIEF_REF} client={BRAND_CO} round={{ ref: ref('client_list', ARABIC_NAME), href: '/work/creators/client-lists/l1', found: 3, priced: 0 }} onStart={() => undefined} /> },
    'no-data': { render: () => <BriefToSourcingAction brief={BRIEF_REF} client={BRAND_CO} row={{ can: {} }} round={null} onStart={() => undefined} /> },
    'by-role': { roles: ['founder', 'cofounder', 'account', 'talent'], render: () => <BriefToSourcingAction brief={BRIEF_REF} client={BRAND_CO} round={null} onStart={() => undefined} /> },
  },
})
