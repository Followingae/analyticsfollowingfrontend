import { defineStories } from '@/platform/kit/define'
import { at, fromNow } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { bookingDetail, teamBrief } from '@/platform/kit/fixtures/domain'
import type { BookingDetail } from './booking-peek.types'
import { BookingPeek, BookingPeekSkeleton } from './booking-peek'

export default defineStories({
  id: 'domain/deliver/booking-peek', layer: 'domain', covers: ['03:booking-peek'],
  surfaces: ['review'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <BookingPeek read={ready<BookingDetail | null>(bookingDetail())} href="/work/campaigns/c1/delivery?id=booking_0" onVerb={() => undefined} onStep={() => undefined} onClose={() => undefined} /> },
    participant: { width: 'panel', roles: ['talent'], render: () => <BookingPeek read={ready<BookingDetail | null>(bookingDetail({ talk: { tail: [], windowEnds: null, holder: 'agent' } }))} form="participant" conversation={<span>Conversation</span>} audience={<span>Audience</span>} href={null} onVerb={() => undefined} onClose={() => undefined} /> },
    loading: { width: 'panel', render: () => <BookingPeekSkeleton /> },
    failed: { width: 'panel', render: () => <BookingPeek read={failed<BookingDetail | null>()} href={null} onVerb={() => undefined} onClose={() => undefined} /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <BookingPeek read={ready<BookingDetail | null>(bookingDetail({ creator: teamBrief(0, { name: LONG_NAME }), commitment: { terms: `${LONG_NAME} ${LONG_NAME}`, place: LONG_NAME, at: at(2, '17:00'), saidYes: { how: LONG_NAME, at: at(-2, '14:02') } }, costCents: NINE_DIGITS * 100, sellCents: NINE_DIGITS * 100 }))} href={null} onVerb={() => undefined} onClose={() => undefined} /> },
    arabic: { width: 'panel', roles: ['talent'], render: () => <BookingPeek read={ready<BookingDetail | null>(bookingDetail({ creator: teamBrief(0, { name: ARABIC_NAME }), talk: { tail: [{ id: 'm1', from: 'creator', text: ARABIC_LINE, at: at(0, '09:30') }], windowEnds: fromNow(360), holder: 'person' } }))} href={null} onVerb={() => undefined} onClose={() => undefined} /> },
    'no-data': { width: 'panel', roles: ['founder'], render: () => <BookingPeek read={ready<BookingDetail | null>(bookingDetail({ stops: {}, commitment: null, lines: [], visit: null, talk: null, costCents: null, sellCents: null, due: null, owner: null }))} form="seat" href={null} onVerb={() => undefined} onClose={() => undefined} /> },
    'no-access': { width: 'panel', render: () => <BookingPeek read={ready<BookingDetail | null>(null)} href={null} onVerb={() => undefined} onClose={() => undefined} /> },
    'by-role': { width: 'panel', roles: ['founder', 'cofounder', 'talent', 'account'], render: () => <BookingPeek read={ready<BookingDetail | null>(bookingDetail())} href={null} onVerb={() => undefined} onClose={() => undefined} /> },
  },
})
