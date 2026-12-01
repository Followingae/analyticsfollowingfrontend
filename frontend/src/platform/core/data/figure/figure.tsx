import { Stub } from '@/platform/core/feedback/stub'
import type { FigureProps, FigureSkeletonProps } from './figure.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Figure(_props: FigureProps) {
  return <Stub name="Figure" size="text" parts={['value', 'unit', 'change']} />
}
export function FigureSkeleton(_props: FigureSkeletonProps) {
  return <Stub name="FigureSkeleton" size="text" parts={['four digits']} />
}
