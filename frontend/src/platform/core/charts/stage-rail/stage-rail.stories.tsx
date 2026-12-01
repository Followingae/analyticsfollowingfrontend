import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { booking } from '@/platform/state/maps/booking.map'
import { StageRail, StageRailSkeleton } from './stage-rail'

export default defineStories({
  id: 'core/charts/stage-rail', layer: 'core', covers: ['02:stage-rail'],
  waived: {
    arabic: 'Its words are the map\'s labels, written in English.',
  },
  stories: {
    default: { width: 'panel', render: () => <StageRail map={booking} counts={{ enrolled: 4, rate_agreed: 2, contracted: 12, briefed: 3, posted: 4 }} noun={{ one: 'creator', many: 'creators' }} /> },
    ribbon: { width: 'fill', render: () => <StageRail map={booking} counts={{ enrolled: 4, contracted: 12, posted: 4 }} noun={{ one: 'creator', many: 'creators' }} form="both" selected="contracted" onSelect={() => undefined} /> },
    loading: { width: 'panel', render: () => <StageRailSkeleton /> },
    'long-name': { width: 'fill', render: () => <StageRail map={booking} counts={{ enrolled: NINE_DIGITS, contracted: 1, paid: NINE_DIGITS }} noun={{ one: 'creator', many: 'creators' }} form="both" /> },
    'no-data': { width: 'panel', render: () => <StageRail map={booking} counts={{}} noun={{ one: 'creator', many: 'creators' }} /> },
  },
})
