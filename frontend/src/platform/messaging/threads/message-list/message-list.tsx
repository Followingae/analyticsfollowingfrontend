import { Stub } from '@/platform/core/feedback/stub'
import type { MessageListProps, MessageListSkeletonProps } from './message-list.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function MessageList(_props: MessageListProps) {
  return <Stub name="MessageList" size="panel" parts={['older', 'days', 'lines', 'unread', 'foot', 'latest']} />
}
export function MessageListSkeleton(_props: MessageListSkeletonProps) {
  return <Stub name="MessageListSkeleton" size="panel" parts={['3 groups']} />
}
