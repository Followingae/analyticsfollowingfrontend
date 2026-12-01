import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { booking } from '@/platform/state/maps/booking.map'
import { StageBar } from './stage-bar'

export default defineStories({
  id: 'core/charts/stage-bar', layer: 'core', covers: ['01:stage-bar'],
  waived: {
    loading: 'While the state is read the row around it draws its skeleton.',
    'long-name': 'Its words are the map\'s labels, two or three words each.',
    arabic: 'Its words are the map\'s labels, written in English.',
  },
  stories: {
    default: { width: 'panel', render: () => <StageBar map={booking} state="briefed" form="full" /> },
    inline: { render: () => <StageBar map={booking} state="content_in" late /> },
    stops: { width: 'panel', render: () => <StageBar map={booking} state="contracted" form="full" path={['enrolled', 'rate_agreed', 'contracted', 'briefed', 'posted', 'paid']} stops={{ enrolled: at(-9, '10:00'), rate_agreed: at(-6, '12:00'), contracted: at(-1, '16:10') }} /> },
    dropped: { width: 'panel', render: () => <StageBar map={booking} state="dropped" form="full" /> },
    'no-data': { render: () => <StageBar map={booking} state={null} /> },
  },
})
