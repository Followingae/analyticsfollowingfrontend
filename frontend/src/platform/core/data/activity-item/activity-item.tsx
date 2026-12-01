import { Stub } from '@/platform/core/feedback/stub'
import type { ActivityItemProps, ActivityItemSkeletonProps } from './activity-item.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ActivityItem(_props: ActivityItemProps) {
  return <Stub name="ActivityItem" size="row" parts={['face', 'sentence', 'time']} />
}
export function ActivityItemSkeleton(_props: ActivityItemSkeletonProps) {
  return <Stub name="ActivityItemSkeleton" size="row" parts={['face', 'sentence']} />
}
