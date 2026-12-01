import { Stub } from '@/platform/core/feedback/stub'
import type { SkeletonProps } from './skeleton.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Skeleton(_props: SkeletonProps) {
  return <Stub name="Skeleton" size="block" parts={['shape']} />
}
