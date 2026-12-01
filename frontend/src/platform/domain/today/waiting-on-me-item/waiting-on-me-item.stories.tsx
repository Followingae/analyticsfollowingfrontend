import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { waitingJob } from '@/platform/kit/fixtures/domain'
import { WaitingOnMeItem, WaitingOnMeItemSkeleton } from './waiting-on-me-item'

export default defineStories({
  id: 'domain/today/waiting-on-me-item', layer: 'domain', covers: ['03:waiting-on-me-item'],
  density: true,
  stories: {
    default: { width: 'panel', render: () => <WaitingOnMeItem job={waitingJob(0)} onVerb={() => undefined} /> },
    grouped: { width: 'panel', render: () => <WaitingOnMeItem job={waitingJob(1, { parts: [{ id: 'p1', title: 'Price Sara Haddad', href: '/work/creators/to-price?id=creator_0', since: at(-5, '10:00'), due: null }, { id: 'p2', title: 'Price Omar Khalil', href: '/work/creators/to-price?id=creator_1', since: at(-2, '10:00'), due: null }] })} onVerb={() => undefined} /> },
    hero: { width: 'panel', render: () => <WaitingOnMeItem job={waitingJob(2, { due: at(-1, '17:00') })} form="hero" onVerb={() => undefined} /> },
    loading: { width: 'panel', render: () => <WaitingOnMeItemSkeleton count={3} /> },
    'long-name': { width: 'panel', render: () => <WaitingOnMeItem job={waitingJob(0, { title: `${LONG_NAME} ${NINE_DIGITS}`, where: [{ ...BRAND_CO, name: LONG_NAME }, { ...SUMMER_LAUNCH, name: LONG_NAME }] })} onVerb={() => undefined} /> },
    arabic: { width: 'panel', render: () => <WaitingOnMeItem job={waitingJob(0, { title: ARABIC_LINE, where: [{ ...BRAND_CO, name: ARABIC_NAME }] })} onVerb={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <WaitingOnMeItem job={waitingJob(0, { kind: 'a_kind_nobody_knows', where: [], faces: [], since: null, due: null, next: null })} onVerb={() => undefined} /> },
    'by-role': { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <WaitingOnMeItem job={waitingJob(0)} onVerb={() => undefined} /> },
  },
})
