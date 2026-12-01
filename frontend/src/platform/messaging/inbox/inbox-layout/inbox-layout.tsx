import { Stub } from '@/platform/core/feedback/stub'
import type { InboxLayoutProps, InboxLayoutSkeletonProps } from './inbox-layout.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function InboxLayout(_props: InboxLayoutProps) {
  return <Stub name="InboxLayout" size="page" parts={['header', 'banner', 'stream', 'drafts', 'field']} />
}
export function InboxLayoutSkeleton(_props: InboxLayoutSkeletonProps) {
  return <Stub name="InboxLayoutSkeleton" size="page" parts={['header', '3 groups']} />
}
