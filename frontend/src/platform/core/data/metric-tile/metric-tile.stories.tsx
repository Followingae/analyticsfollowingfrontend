import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { MetricTile, MetricTileSkeleton } from './metric-tile'

export default defineStories({
  id: 'core/data/metric-tile', layer: 'core', covers: ['02:metric-tile'],
  stories: {
    default: { render: () => <MetricTile label="Bookings" value={42} unknown="Bookings not counted" change={{ by: 12, since: 'since October', goodWhen: 'up' }} series={[3, 5, 4, 6, 8, 7, 9]} href="/work/campaigns?view=booked" /> },
    loading: { render: () => <MetricTileSkeleton series /> },
    'long-name': { width: 'panel', render: () => <MetricTile label={LONG_NAME} value={NINE_DIGITS} unknown="Not counted" size="hero" /> },
    arabic: { render: () => <MetricTile label={ARABIC_NAME} value={12} unknown="Not counted" /> },
    'no-data': { render: () => <MetricTile label="Bookings" value={null} unknown="Bookings not counted" /> },
    money: { roles: ['founder', 'talent', 'account'], render: () => <MetricTile label="Sold this month" cents={24_000_000} side="sell" unknown="Not known" form="card" icon="banknote" /> },
  },
})
