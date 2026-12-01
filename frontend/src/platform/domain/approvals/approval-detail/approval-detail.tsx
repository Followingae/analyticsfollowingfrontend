import { Stub } from '@/platform/core/feedback/stub'
import type { ApprovalDetailProps, ApprovalDetailSkeletonProps } from './approval-detail.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ApprovalDetail(_props: ApprovalDetailProps) {
  return <Stub name="ApprovalDetail" size="panel" parts={['header', 'changes', 'evidence', 'history', 'thread', 'answers']} />
}
export function ApprovalDetailSkeleton(_props: ApprovalDetailSkeletonProps) {
  return <Stub name="ApprovalDetailSkeleton" size="panel" parts={['header', 'changes', 'evidence']} />
}
