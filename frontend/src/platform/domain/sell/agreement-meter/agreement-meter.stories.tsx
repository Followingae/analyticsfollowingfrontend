import { defineStories } from '@/platform/kit/define'
import { at, dayOf } from '@/platform/kit/fixtures/clock'
import { many, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { MONTHS } from '@/platform/kit/fixtures/domain'
import { AgreementMeter, AgreementMeterSkeleton } from './agreement-meter'

export default defineStories({
  id: 'domain/sell/agreement-meter', layer: 'domain', covers: ['03:agreement-meter'],
  waived: {
    arabic: 'It draws figures, months and band words of ours, and nothing a person wrote.',
    'by-role': 'Every role of the team reads the same meter. It counts creators and days, never an amount.',
  },
  stories: {
    default: { width: 'panel', render: () => <AgreementMeter months={MONTHS} onOpen={() => undefined} /> },
    compact: { width: 'panel', render: () => <AgreementMeter form="compact" months={MONTHS} /> },
    bands: { width: 'panel', render: () => <AgreementMeter form="bands" months={MONTHS} bands={[{ band: 'nano', used: 4, allowance: 6 }, { band: 'micro', used: 2, allowance: 3 }]} /> },
    'full-up': { width: 'panel', render: () => <AgreementMeter months={MONTHS.map((m) => (m.when === 'current' ? { ...m, used: m.allowance } : m))} refused="The allowance of this month is used." /> },
    trial: { render: () => <AgreementMeter form="trial" left={9} of={14} endsAt={at(9, '00:00')} /> },
    allowance: { render: () => <AgreementMeter form="allowance" noun={{ one: 'creator', many: 'creators' }} used={7} of={10} /> },
    loading: { width: 'panel', render: () => <AgreementMeterSkeleton /> },
    'long-name': { width: 'panel', render: () => <AgreementMeter months={many(24, (i) => ({ month: dayOf(i * 31 - 300), allowance: NINE_DIGITS, used: NINE_DIGITS, when: 'past' as const, children: [] }))} endedAt={at(-10, '00:00')} /> },
    'no-data': { render: () => <AgreementMeter form="trial" left={null} of={14} endsAt={null} /> },
  },
})
