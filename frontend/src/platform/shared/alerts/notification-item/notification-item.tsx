import { Stub } from '@/platform/core/feedback/stub'
import type { NotificationItemProps, NotificationItemSkeletonProps } from './notification-item.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function NotificationItem(_props: NotificationItemProps) {
  return <Stub name="NotificationItem" size="row-2" parts={['mark', 'sentence', 'time', 'chip', 'unread']} />
}
export function NotificationItemSkeleton(_props: NotificationItemSkeletonProps) {
  return <Stub name="NotificationItemSkeleton" size="row-2" parts={['mark', 'sentence']} />
}
