import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, failed, LINA, LONG_NAME, ready } from '@/platform/kit/fixtures/core'
import { dutyNow, WEEK } from '@/platform/kit/fixtures/messaging'
import type { RotaDay } from './on-duty-chip.types'
import { DutyRota, DutyRotaSkeleton, OnDutyChip } from './on-duty-chip'

export default defineStories({
  id: 'messaging/triage/on-duty-chip', layer: 'messaging', covers: ['04:on-duty-chip'],
  stories: {
    default: { render: () => <OnDutyChip read={ready(dutyNow())} onOpen={() => undefined} /> },
    you: { render: () => <OnDutyChip read={ready(dutyNow({ me: true }))} onOpen={() => undefined} onHandOver={() => undefined} /> },
    nobody: { render: () => <OnDutyChip read={ready(dutyNow({ who: null, until: null }))} onOpen={() => undefined} /> },
    rota: { width: 'panel', roles: ['founder', 'talent'], render: () => <DutyRota read={ready(WEEK)} onWeek={() => undefined} onAdd={() => undefined} onRemove={() => undefined} onBack={() => undefined} /> },
    'read-only-rota': { width: 'panel', render: () => <DutyRota read={ready(WEEK)} onWeek={() => undefined} /> },
    loading: { width: 'panel', render: () => <DutyRotaSkeleton days={7} /> },
    failed: { width: 'panel', render: () => <DutyRota read={failed<readonly RotaDay[]>()} onWeek={() => undefined} /> },
    'long-name': { render: () => <OnDutyChip read={ready(dutyNow({ who: { ...LINA, name: LONG_NAME } }))} onOpen={() => undefined} /> },
    arabic: { render: () => <OnDutyChip read={ready(dutyNow({ who: { ...LINA, name: ARABIC_NAME } }))} onOpen={() => undefined} /> },
    'no-data': { render: () => <OnDutyChip read={ready(dutyNow({ who: null, until: null, next: null, away: [] }))} onOpen={() => undefined} /> },
  },
})
