import { Stub } from '@/platform/core/feedback/stub'
import type { ConversationRailProps, ConversationRailSkeletonProps } from './conversation-rail.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ConversationRail(_props: ConversationRailProps) {
  return <Stub name="ConversationRail" size="panel" parts={['you', 'inbox', 'creator chats', 'client email', 'desk']} />
}
export function ConversationRailSkeleton(_props: ConversationRailSkeletonProps) {
  return <Stub name="ConversationRailSkeleton" size="panel" parts={['rows']} />
}
