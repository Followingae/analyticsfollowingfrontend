import type { Offer } from '@/platform/access/viewer'
import type { PeekData } from '@/platform/data/ports'
import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, failed, LONG_NAME, NINE_DIGITS, ready, SARA, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { Peek, PeekSkeleton } from './peek'

const DATA: PeekData = { ref: SUMMER_LAUNCH, state: { map: 'campaign', value: 'live' }, facts: [{ label: 'Client', value: 'Brand Co' }, { label: 'Ends', at: at(12, '18:00') }, { label: 'Booked', value: '12 creators' }, { label: 'Sold', cents: 24_000_000, side: 'sell' }] }
const OFFERS: readonly Offer[] = [{ verb: 'openPage', mode: 'do', label: 'Open full page', button: 'Open full page', blocked: null }, { verb: 'nudge', mode: 'do', label: 'Nudge', button: 'Nudge', blocked: 'Nobody is late' }]

export default defineStories({
  id: 'core/overlays/peek', layer: 'core', covers: ['02:peek'],
  stories: {
    default: { roles: ['founder', 'talent', 'account'], render: () => <Peek of={SUMMER_LAUNCH} read={ready<PeekData | null>(DATA)} actions={OFFERS} onAct={() => undefined} /> },
    loading: { render: () => <PeekSkeleton /> },
    docked: { width: 'panel', render: () => <Peek of={SUMMER_LAUNCH} read={ready<PeekData | null>(DATA)} form="docked" /> },
    failed: { render: () => <Peek of={SUMMER_LAUNCH} read={failed<PeekData | null>()} /> },
    'long-name': { render: () => <Peek of={{ ...SUMMER_LAUNCH, name: LONG_NAME }} read={ready<PeekData | null>({ ...DATA, ref: { ...SUMMER_LAUNCH, name: LONG_NAME }, facts: [{ label: LONG_NAME, value: `${LONG_NAME} ${NINE_DIGITS}` }] })} /> },
    arabic: { render: () => <Peek of={{ ...SARA, name: ARABIC_NAME }} read={ready<PeekData | null>({ ...DATA, ref: { ...SARA, name: ARABIC_NAME }, state: null })} /> },
    'no-data': { render: () => <Peek of={SUMMER_LAUNCH} read={ready<PeekData | null>(null)} /> },
  },
})
