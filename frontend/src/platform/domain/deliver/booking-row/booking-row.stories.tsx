import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { booking, teamBrief } from '@/platform/kit/fixtures/domain'
import { BookingRow, BookingRowSkeleton } from './booking-row'

export default defineStories({
  id: 'domain/deliver/booking-row', layer: 'domain', covers: ['03:booking-row'],
  density: true,
  do: ['Replaces the rows of the pipeline, the chasing list and the delivery tab.'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <BookingRow row={booking(0)} spans href="/work/campaigns/c1/delivery?id=booking_0" onVerb={() => undefined} menu={<span>Menu</span>} /> },
    late: { width: 'fill', roles: ['talent'], render: () => <BookingRow row={booking(1, { state: 'briefed', late: true, since: at(-6, '10:00'), due: at(-2, '17:00') })} href="/work/campaigns/c1/delivery?id=booking_1" onVerb={() => undefined} /> },
    dropped: { width: 'fill', roles: ['talent'], render: () => <BookingRow row={booking(2, { state: 'dropped', next: null, dropped: { at: at(-1, '09:00'), why: 'The creator cancelled.' } })} href="/work/campaigns/c1/delivery?id=booking_2" onVerb={() => undefined} /> },
    card: { width: 'panel', roles: ['talent'], render: () => <BookingRow row={booking(3)} form="card" href="/work/campaigns/c1/delivery?id=booking_3" onVerb={() => undefined} /> },
    loading: { width: 'fill', render: () => <BookingRowSkeleton count={3} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <BookingRow row={booking(0, { creator: teamBrief(0, { name: LONG_NAME, handle: 'sara.haddad.of.the.summer.launch' }), campaign: { ...SUMMER_LAUNCH, name: LONG_NAME }, costCents: NINE_DIGITS * 100, sellCents: NINE_DIGITS * 100, deliverables: [{ key: 'reel', quantity: NINE_DIGITS }] })} spans href="/work/campaigns/c1/delivery?id=booking_0" onVerb={() => undefined} /> },
    arabic: { width: 'fill', roles: ['talent'], render: () => <BookingRow row={booking(0, { creator: teamBrief(0, { name: ARABIC_NAME }) })} href="/work/campaigns/c1/delivery?id=booking_0" onVerb={() => undefined} /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <BookingRow row={booking(0, { state: null, since: null, due: null, waitingOn: null, next: null, deliverables: [], costCents: null, sellCents: null, chat: null, owner: null })} href="/work/campaigns/c1/delivery?id=booking_0" onVerb={() => undefined} /> },
    'by-role': { width: 'fill', roles: ['founder', 'cofounder', 'talent', 'account', 'sales'], render: () => <BookingRow row={booking(0)} href="/work/campaigns/c1/delivery?id=booking_0" onVerb={() => undefined} /> },
  },
})
