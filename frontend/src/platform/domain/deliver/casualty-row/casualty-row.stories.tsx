import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { casualty } from '@/platform/kit/fixtures/domain'
import { CasualtyRow, CasualtyRowSkeleton } from './casualty-row'

export default defineStories({
  id: 'domain/deliver/casualty-row', layer: 'domain', covers: ['03:casualty-row'],
  density: true,
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', render: () => <CasualtyRow row={casualty(0)} href="/work/campaigns/c1/delivery?id=b1" /> },
    line: { width: 'fill', render: () => <CasualtyRow row={casualty(1, { endedBy: 'brand', counts: false, consequence: { is: 'none', until: null } })} form="line" href={null} /> },
    lifted: { width: 'fill', render: () => <CasualtyRow row={casualty(2, { lifted: { by: 'leadership', at: at(-1, '11:00'), why: 'Illness.' } })} href={null} /> },
    loading: { width: 'fill', render: () => <CasualtyRowSkeleton count={3} /> },
    'long-name': { width: 'fill', render: () => <CasualtyRow row={casualty(0, { reason: `${LONG_NAME} ${LONG_NAME}`, noticeHours: NINE_DIGITS, campaign: { ...SUMMER_LAUNCH, name: LONG_NAME } })} href={null} /> },
    arabic: { width: 'fill', render: () => <CasualtyRow row={casualty(0, { reason: ARABIC_LINE })} href={null} /> },
    'no-data': { width: 'fill', render: () => <CasualtyRow row={casualty(0, { endedAt: null, noticeHours: null, reason: null, seat: null })} href={null} /> },
    'by-role': { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <CasualtyRow row={casualty(0, { can: { 'reliability.lift': 'do' } })} href={null} onLift={() => undefined} /> },
  },
})
