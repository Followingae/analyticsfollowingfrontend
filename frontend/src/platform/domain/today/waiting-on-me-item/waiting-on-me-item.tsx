import { Stub } from '@/platform/core/feedback/stub'
import type { WaitingOnMeItemProps, WaitingOnMeItemSkeletonProps } from './waiting-on-me-item.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function WaitingOnMeItem(_props: WaitingOnMeItemProps) {
  return <Stub name="WaitingOnMeItem" size="row-2" parts={['disc', 'title', 'where', 'faces', 'age', 'next action']} />
}
export function WaitingOnMeItemSkeleton(_props: WaitingOnMeItemSkeletonProps) {
  return <Stub name="WaitingOnMeItemSkeleton" size="row-2" parts={['disc', 'title']} />
}
