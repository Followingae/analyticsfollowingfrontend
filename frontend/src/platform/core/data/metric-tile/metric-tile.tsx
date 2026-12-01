import { Stub } from '@/platform/core/feedback/stub'
import type { MetricTileProps, MetricTileSkeletonProps } from './metric-tile.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function MetricTile(_props: MetricTileProps) {
  return <Stub name="MetricTile" size="tile" parts={['label', 'figure', 'change', 'sparkline']} />
}
export function MetricTileSkeleton(_props: MetricTileSkeletonProps) {
  return <Stub name="MetricTileSkeleton" size="tile" parts={['label', 'figure']} />
}
