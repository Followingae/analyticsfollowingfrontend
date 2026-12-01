import { Stub } from '@/platform/core/feedback/stub'
import type { PushNotificationProps } from './push-notification.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function PushNotification(_props: PushNotificationProps) {
  return <Stub name="PushNotification" size="panel" parts={['icon', 'title', 'body', 'done']} />
}
