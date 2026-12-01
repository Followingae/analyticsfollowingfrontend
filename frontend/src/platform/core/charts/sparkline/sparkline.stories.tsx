import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, many } from '@/platform/kit/fixtures/core'
import { Sparkline, SparklineSkeleton } from './sparkline'

export default defineStories({
  id: 'core/charts/sparkline', layer: 'core', covers: ['01:sparkline', '02:sparkline'],
  waived: {
    arabic: 'It holds no text. Its summary is ours.',
  },
  stories: {
    default: { render: () => <Sparkline series={[3, 5, 4, 6, 8, 7, 9]} label="Followers over 7 days" /> },
    columns: { render: () => <Sparkline series={[3, 5, 4, 6, 8, 7, 9]} form="columns" size="row" label="Bookings per week" /> },
    loading: { render: () => <SparklineSkeleton /> },
    'long-name': { width: 'panel', render: () => <Sparkline series={many(60, (i) => (i * 7919) % 100)} label={LONG_NAME} /> },
    'no-data': { render: () => <Sparkline series={[3, null]} label="Followers over 7 days" /> },
  },
})
