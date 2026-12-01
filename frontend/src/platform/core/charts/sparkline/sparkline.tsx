import { Stub } from '@/platform/core/feedback/stub'
import type { SparklineProps, SparklineSkeletonProps } from './sparkline.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Sparkline(_props: SparklineProps) {
  return <Stub name="Sparkline" size="text" parts={['line', 'last point']} />
}
export function SparklineSkeleton(_props: SparklineSkeletonProps) {
  return <Stub name="SparklineSkeleton" size="text" parts={['line']} />
}
