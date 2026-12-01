import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { casting } from '@/platform/kit/fixtures/domain'
import { CastingCard, CastingCardSkeleton } from './casting-card'

export default defineStories({
  id: 'domain/deliver/casting-card', layer: 'domain', covers: ['03:casting-card'],
  surfaces: ['review'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <CastingCard casting={casting(0)} href="/work/castings/casting_0" onLink={() => undefined} /> },
    row: { width: 'fill', roles: ['talent'], render: () => <CastingCard casting={casting(1)} form="row" href="/work/castings/casting_1" /> },
    launch: { width: 'panel', roles: ['founder'], render: () => <CastingCard casting={casting(2, { state: 'awaiting_approval', reached: null, replied: null, committed: null, standby: null, stopped: 'no_location' })} form="launch" href={null} /> },
    loading: { width: 'panel', render: () => <CastingCardSkeleton /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <CastingCard casting={casting(0, { name: LONG_NAME, venue: LONG_NAME, client: { ...BRAND_CO, name: LONG_NAME }, reached: NINE_DIGITS, replied: NINE_DIGITS, committed: NINE_DIGITS, standby: NINE_DIGITS, spent: { messagesCents: NINE_DIGITS * 100, aiCents: NINE_DIGITS * 100, cashCents: NINE_DIGITS * 100 } })} href={null} /> },
    arabic: { width: 'panel', roles: ['talent'], render: () => <CastingCard casting={casting(0, { name: ARABIC_NAME, venue: ARABIC_NAME })} href={null} /> },
    'no-data': { width: 'panel', roles: ['founder'], render: () => <CastingCard casting={casting(0, { eventAt: null, venue: null, state: null, audience: null, reached: null, replied: null, committed: null, standby: null, spent: null, link: null })} href={null} /> },
    'by-role': { width: 'panel', roles: ['founder', 'cofounder', 'talent', 'account'], render: () => <CastingCard casting={casting(0, { stopped: 'cap' })} href={null} /> },
  },
})
