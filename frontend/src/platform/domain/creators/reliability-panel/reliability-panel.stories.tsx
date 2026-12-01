import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS, ready, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { COMMITMENT, reliability } from '@/platform/kit/fixtures/domain'
import type { Reliability } from './reliability-panel.types'
import { ReliabilityPanel, ReliabilityPanelSkeleton } from './reliability-panel'

export default defineStories({
  id: 'domain/creators/reliability-panel', layer: 'domain', covers: ['03:reliability-panel'],
  stories: {
    default: { width: 'fill', render: () => <ReliabilityPanel read={ready<Reliability | null>(reliability())} onOpen={() => undefined} /> },
    condensed: { width: 'panel', render: () => <ReliabilityPanel read={ready<Reliability | null>(reliability())} form="condensed" /> },
    paused: { width: 'fill', render: () => <ReliabilityPanel read={ready<Reliability | null>(reliability({ hold: { is: 'paused', until: at(60, '00:00'), why: 'A late cancellation.', by: 'leadership' }, can: { 'reliability.lift': 'do' } }))} onLift={() => undefined} /> },
    loading: { width: 'fill', render: () => <ReliabilityPanelSkeleton /> },
    'long-name': { width: 'fill', render: () => <ReliabilityPanel read={ready<Reliability | null>(reliability({ commitments: NINE_DIGITS, record: [{ ...COMMITMENT, terms: LONG_NAME, campaign: { ...SUMMER_LAUNCH, name: LONG_NAME } }] }))} /> },
    arabic: { width: 'fill', render: () => <ReliabilityPanel read={ready<Reliability | null>(reliability({ hold: { is: 'paused', until: null, why: ARABIC_LINE, by: 'leadership' } }))} /> },
    'no-data': { width: 'fill', render: () => <ReliabilityPanel read={ready<Reliability | null>(null)} /> },
    'by-role': { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <ReliabilityPanel read={ready<Reliability | null>(reliability())} onLift={() => undefined} /> },
  },
})
