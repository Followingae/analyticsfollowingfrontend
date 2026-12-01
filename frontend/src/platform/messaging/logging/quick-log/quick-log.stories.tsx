import { nothing } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, BRAND_CO, LONG_NAME, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { entryLink, quickProps, SEED, teammate } from '@/platform/kit/fixtures/messaging'
import { QuickLog, QuickLogSkeleton } from './quick-log'

export default defineStories({
  id: 'messaging/logging/quick-log', layer: 'messaging', covers: ['04:quick-log'],
  do: ['Replaces the create dialog of the old requests, the touch dialog of a brand and the sheet that logs an ask on a client.'],
  stories: {
    default: { width: 'panel', roles: ['founder'], render: () => <QuickLog {...quickProps({})} /> },
    'from-a-campaign': { width: 'panel', roles: ['account'], render: () => <QuickLog {...quickProps({ client: BRAND_CO, campaign: SUMMER_LAUNCH, lock: ['client', 'campaign'] })} /> },
    'from-a-comment': { width: 'panel', roles: ['talent'], render: () => <QuickLog {...quickProps(SEED)} /> },
    'follow-up': { width: 'panel', roles: ['founder'], render: () => <QuickLog {...quickProps({ follow_up_of: entryLink(0), client: BRAND_CO })} /> },
    ask: { width: 'panel', roles: ['account'], render: () => <QuickLog {...quickProps({ kind: 'ask', client: BRAND_CO, owner: teammate(1) })} /> },
    decision: { width: 'panel', roles: ['account'], render: () => <QuickLog {...quickProps({ kind: 'decision', client: BRAND_CO, campaign: 'general' })} /> },
    loading: { width: 'panel', render: () => <QuickLogSkeleton /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <QuickLog {...quickProps({ client: { ...BRAND_CO, name: LONG_NAME }, campaign: { ...SUMMER_LAUNCH, name: LONG_NAME }, owner: teammate(0, { name: LONG_NAME }) })} /> },
    arabic: { width: 'panel', roles: ['founder'], render: () => <QuickLog {...quickProps({ client: { ...BRAND_CO, name: ARABIC_NAME }, quotes: [{ sender: ARABIC_NAME, at: at(0, '14:05'), text: ARABIC_LINE }] })} /> },
    'no-data': { width: 'panel', roles: ['founder'], render: () => <QuickLog {...quickProps({})} clients={() => nothing('clients-none', [])} labels={nothing('labels-none', { rows: [], open: 0, limit: 20 })} /> },
  },
})
