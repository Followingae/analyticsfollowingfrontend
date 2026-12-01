import { Stub } from '@/platform/core/feedback/stub'
import type { ColumnChartProps, ColumnChartSkeletonProps } from './column-chart.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ColumnChart(_props: ColumnChartProps) {
  return <Stub name="ColumnChart" size="block" parts={['columns', 'values', 'baseline', 'table']} />
}
export function ColumnChartSkeleton(_props: ColumnChartSkeletonProps) {
  return <Stub name="ColumnChartSkeleton" size="block" parts={['columns', 'baseline']} />
}
