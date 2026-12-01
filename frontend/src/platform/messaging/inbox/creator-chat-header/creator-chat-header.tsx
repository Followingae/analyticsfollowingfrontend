import { Stub } from '@/platform/core/feedback/stub'
import type { CreatorChatHeaderProps, CreatorChatHeaderSkeletonProps } from './creator-chat-header.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function CreatorChatHeader(_props: CreatorChatHeaderProps) {
  return <Stub name="CreatorChatHeader" size="bar" parts={['face', 'name', 'about', 'agent', 'window', 'clock', 'owner', 'search', 'record']} />
}
export function CreatorChatHeaderSkeleton(_props: CreatorChatHeaderSkeletonProps) {
  return <Stub name="CreatorChatHeaderSkeleton" size="bar" parts={['face', 'name']} />
}
