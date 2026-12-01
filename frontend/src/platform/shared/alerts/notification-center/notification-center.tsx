import { Stub } from '@/platform/core/feedback/stub'
import type { NotificationCenterProps, NotificationCenterSkeletonProps } from './notification-center.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function NotificationCenter(_props: NotificationCenterProps) {
  return <Stub name="NotificationCenter" size="panel" parts={['header', 'tabs', 'days', 'rows', 'clear', 'doors']} />
}
export function NotificationCenterSkeleton(_props: NotificationCenterSkeletonProps) {
  return <Stub name="NotificationCenterSkeleton" size="panel" parts={['header', 'rows']} />
}
