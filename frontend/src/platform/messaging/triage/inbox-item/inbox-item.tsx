import { Stub } from '@/platform/core/feedback/stub'
import type { InboxItemProps, InboxItemSkeletonProps } from './inbox-item.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function InboxItem(_props: InboxItemProps) {
  return <Stub name="InboxItem" size="row-2" parts={['mark', 'badge', 'headline', 'preview', 'time', 'about', 'clock']} />
}
export function InboxItemSkeleton(_props: InboxItemSkeletonProps) {
  return <Stub name="InboxItemSkeleton" size="row-2" parts={['mark', 'headline']} />
}
