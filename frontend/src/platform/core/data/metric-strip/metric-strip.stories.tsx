import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import type { MetricStripProps } from './metric-strip.types'
import { MetricStrip, MetricStripSkeleton } from './metric-strip'

const TILES: MetricStripProps['tiles'] = [
    { id: 'booked', label: 'Booked', value: 42, unknown: 'Not counted' },
    { id: 'late', label: 'Late', value: 3, unknown: 'Not counted', change: { by: -25, since: 'since last week', goodWhen: 'down' } },
    { id: 'reach', label: 'Reach', value: 1_680_000, unknown: 'Not measured' },
    { id: 'rate', label: 'Engagement', value: 4.2, format: 'engagement', unknown: 'Not measured' },
  ]

export default defineStories({
  id: 'core/data/metric-strip', layer: 'core', covers: ['02:metric-strip'],
  stories: {
    default: { width: 'fill', render: () => <MetricStrip label="Summer Launch in numbers" tiles={TILES} form="even" /> },
    loading: { width: 'fill', render: () => <MetricStripSkeleton count={4} /> },
    'long-name': { width: 'fill', render: () => <MetricStrip label={LONG_NAME} tiles={TILES.map((t) => ({ ...t, label: LONG_NAME }))} /> },
    arabic: { width: 'fill', render: () => <MetricStrip label={ARABIC_NAME} tiles={TILES.slice(0, 2).map((t) => ({ ...t, label: ARABIC_NAME }))} /> },
    'no-data': { width: 'fill', render: () => <MetricStrip label="Summer Launch in numbers" tiles={[{ id: 'booked', label: 'Booked', value: null, unknown: 'Not counted' }, { id: 'late', label: 'Late', value: null, unknown: 'Not counted' }]} /> },
  },
})
