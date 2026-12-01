import { Stub } from '@/platform/core/feedback/stub'
import type { StageRailProps, StageRailSkeletonProps } from './stage-rail.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function StageRail<S extends string>(_props: StageRailProps<S>) {
  return <Stub name="StageRail" size="row" parts={['segments', 'ribbon']} />
}
export function StageRailSkeleton(_props: StageRailSkeletonProps) {
  return <Stub name="StageRailSkeleton" size="row" parts={['pill']} />
}
