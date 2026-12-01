import { Stub } from '@/platform/core/feedback/stub'
import type { ApprovalCardProps, ApprovalCardSkeletonProps } from './approval-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ApprovalCard(_props: ApprovalCardProps) {
  return <Stub name="ApprovalCard" size="block" parts={['kind', 'age', 'title', 'asked by', 'evidence', 'flags', 'approve', 'send back', 'reject']} />
}
export function ApprovalCardSkeleton(_props: ApprovalCardSkeletonProps) {
  return <Stub name="ApprovalCardSkeleton" size="block" parts={['kind', 'title', 'evidence']} />
}
