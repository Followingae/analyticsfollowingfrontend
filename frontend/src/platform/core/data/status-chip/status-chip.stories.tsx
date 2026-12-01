import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { booking } from '@/platform/state/maps/booking.map'
import { StatusChip } from './status-chip'

const SENT: string = 'rate_agreed'
const NOBODY_KNOWS: string = 'a_value_nobody_knows'

export default defineStories({
  id: 'core/data/status-chip', layer: 'core', covers: ['02:status-chip'],
  surfaces: ['review'],
  waived: {
    loading: 'A chip is drawn from a state that was read. While it is read the row draws its skeleton.',
    'long-name': 'Its label comes from the map, where a label is two or three words.',
    arabic: 'Its label comes from the map, which is written in English.',
  },
  stories: {
    default: { render: () => <StatusChip map={booking} state="content_in" since={at(-3, '10:00')} /> },
    late: { render: () => <StatusChip map={booking} state="briefed" late since={at(-9, '10:00')} /> },
    dot: { render: () => <StatusChip map={booking} state="posted" form="dot" size="sm" /> },
    quiet: { render: () => <StatusChip map={booking} state="paid" form="quiet" /> },
    'from-server': { render: () => <StatusChip map={booking} state={SENT} row={{ mine: true }} /> },
    'no-data': { render: () => <StatusChip map={booking} state={null} /> },
    unknown: { render: () => <StatusChip map={booking} state={NOBODY_KNOWS} /> },
    moves: { render: () => <StatusChip map={booking} state="contracted" onMove={() => undefined} /> },
  },
})
