import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { liveDay, liveSeat, teamBrief } from '@/platform/kit/fixtures/domain'
import type { LiveDay } from './live-day-board.types'
import { LiveDayBoard, LiveDayBoardSkeleton, LiveDayTile } from './live-day-board'

export default defineStories({
  id: 'domain/deliver/live-day-board', layer: 'domain', covers: ['03:live-day-board'],
  waived: {
    'by-role': 'Every role of the team reads the same board. It holds no amount, and who may mark an arrival is in each seat\'s grants.',
  },
  stories: {
    default: { width: 'fill', render: () => <LiveDayBoard read={ready(liveDay())} onVerb={() => undefined} /> },
    tile: { render: () => <LiveDayTile seat={liveSeat(1, { state: 'late', lateBy: 12 })} onVerb={() => undefined} /> },
    wrapped: { width: 'fill', render: () => <LiveDayBoard read={ready(liveDay({ phase: 'wrapped', wrappedAt: at(0, '23:10') }))} wall onVerb={() => undefined} /> },
    loading: { width: 'fill', render: () => <LiveDayBoardSkeleton tiles={8} /> },
    failed: { width: 'fill', render: () => <LiveDayBoard read={failed<LiveDay>()} onVerb={() => undefined} /> },
    'long-name': { width: 'fill', render: () => <LiveDayBoard read={ready(liveDay({ name: LONG_NAME, venue: LONG_NAME, counts: { confirmed: NINE_DIGITS, on_the_way: NINE_DIGITS, arrived: NINE_DIGITS, late: NINE_DIGITS, out: NINE_DIGITS }, seats: [liveSeat(0, { creator: teamBrief(0, { name: LONG_NAME }), lateBy: NINE_DIGITS, state: 'late' })] }))} onVerb={() => undefined} /> },
    arabic: { width: 'fill', render: () => <LiveDayBoard read={ready(liveDay({ seats: [liveSeat(0, { creator: teamBrief(0, { name: ARABIC_NAME }) })] }))} onVerb={() => undefined} /> },
    'no-data': { width: 'fill', render: () => <LiveDayBoard read={ready(liveDay({ phase: 'before', venue: null, liveHref: null, counts: { confirmed: null, on_the_way: null, arrived: null, late: null, out: null }, seats: [], standbys: [] }))} onVerb={() => undefined} /> },
    list: { width: 'panel', render: () => <LiveDayBoard read={ready(liveDay())} form="list" onVerb={() => undefined} /> },
  },
})
