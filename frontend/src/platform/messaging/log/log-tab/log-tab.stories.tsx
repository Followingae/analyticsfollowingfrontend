import { nothing } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, BRAND_CO, LONG_NAME, many, NINE_DIGITS, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { broken, entry, logTabData, logTabProps } from '@/platform/kit/fixtures/messaging'
import type { LogTabView } from './log-tab.types'
import { LogTab, LogTabSkeleton } from './log-tab'

const tab = (o: Parameters<typeof logTabData>[0] = {}, of = BRAND_CO, view: Partial<LogTabView> = {}) => <LogTab {...logTabProps(of, view)} tab={nothing(`log-tab-${JSON.stringify(o).length}-${of.kind}`, logTabData(o))} />

export default defineStories({
  id: 'messaging/log/log-tab', layer: 'messaging', covers: ['04:log-tab'],
  surfaces: ['review'],
  do: ['Replaces the request block and the touches on a client.'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => tab() },
    campaign: { width: 'fill', roles: ['founder'], render: () => tab({ campaigns: [], agreed: many(5, (i) => entry(i, { kind: 'decision', title: 'Agreed: two reels, no stories', state: null, owner: null, due_at: null })) }, SUMMER_LAUNCH) },
    email: { width: 'fill', roles: ['account'], render: () => tab({}, BRAND_CO, { segment: 'email' }) },
    'nothing-logged': { width: 'fill', roles: ['founder'], render: () => tab({ open: 0, waiting: 0, done_30d: 0, new_to_me: 0, campaigns: [], agreed: [], rows: [], more: false }) },
    loading: { width: 'fill', render: () => <LogTabSkeleton rows={6} /> },
    failed: { width: 'fill', roles: ['founder'], render: () => <LogTab {...logTabProps(BRAND_CO)} tab={broken('log-tab-failed')} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => tab({ open: NINE_DIGITS, rows: [entry(0, { title: LONG_NAME })] }, { ...BRAND_CO, name: LONG_NAME }) },
    arabic: { width: 'fill', roles: ['founder'], render: () => tab({ rows: [entry(0, { title: ARABIC_LINE })] }, { ...BRAND_CO, name: ARABIC_NAME }) },
    'no-data': { width: 'fill', roles: ['founder'], render: () => tab({ campaigns: [], agreed: [], rows: [entry(0, { campaign: null, owner: null, due_at: null, said: null })], more: false }) },
  },
})
