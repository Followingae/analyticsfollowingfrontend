import { Stub } from '@/platform/core/feedback/stub'
import type { NotificationPreferencesProps, NotificationPreferencesSkeletonProps } from './notification-preferences.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function NotificationPreferences(_props: NotificationPreferencesProps) {
  return <Stub name="NotificationPreferences" size="panel" parts={['kinds', 'bell', 'phone', 'digest', 'quiet hours', 'away', 'this device', 'devices']} />
}
export function NotificationPreferencesSkeleton(_props: NotificationPreferencesSkeletonProps) {
  return <Stub name="NotificationPreferencesSkeleton" size="panel" parts={['rows']} />
}
