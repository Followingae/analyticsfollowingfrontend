import { Stub } from '@/platform/core/feedback/stub'
import type { WatchItemProps, WatchItemSkeletonProps } from './watch-item.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function WatchItem(_props: WatchItemProps) {
  return <Stub name="WatchItem" size="row" parts={['dot', 'name', 'owner', 'stages']} />
}
export function WatchItemSkeleton(_props: WatchItemSkeletonProps) {
  return <Stub name="WatchItemSkeleton" size="row" parts={['dot', 'name']} />
}
