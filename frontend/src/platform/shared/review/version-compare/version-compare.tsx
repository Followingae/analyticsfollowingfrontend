import { Stub } from '@/platform/core/feedback/stub'
import type { VersionCompareProps, VersionCompareSkeletonProps } from './version-compare.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function VersionCompare(_props: VersionCompareProps) {
  return <Stub name="VersionCompare" size="panel" parts={['version', 'player', 'note', 'pins', 'player', 'captions']} />
}
export function VersionCompareSkeleton(_props: VersionCompareSkeletonProps) {
  return <Stub name="VersionCompareSkeleton" size="panel" parts={['player', 'note', 'player']} />
}
