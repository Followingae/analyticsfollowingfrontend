import { Stub } from '@/platform/core/feedback/stub'
import type { ChartTableProps, LegendProps } from './palette.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Legend(_props: LegendProps) {
  return <Stub name="Legend" size="row" parts={['swatch', 'label']} />
}
export function ChartTable(_props: ChartTableProps) {
  return <Stub name="ChartTable" size="text" parts={['caption', 'rows']} />
}
