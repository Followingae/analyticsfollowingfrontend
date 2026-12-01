import { Stub } from '@/platform/core/feedback/stub'
import type { ConversationListItemProps, ConversationListItemSkeletonProps } from './conversation-list-item.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ConversationListItem(_props: ConversationListItemProps) {
  return <Stub name="ConversationListItem" size="row" parts={['mark', 'name', 'count']} />
}
export function ConversationListItemSkeleton(_props: ConversationListItemSkeletonProps) {
  return <Stub name="ConversationListItemSkeleton" size="row" parts={['mark', 'name']} />
}
