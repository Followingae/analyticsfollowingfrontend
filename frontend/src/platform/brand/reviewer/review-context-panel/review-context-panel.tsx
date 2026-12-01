import { Stub } from '@/platform/core/feedback/stub'
import type { ReviewContextPanelProps, ReviewContextPanelSkeletonProps } from './review-context-panel.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ReviewContextPanel(_props: ReviewContextPanelProps) {
  return <Stub name="ReviewContextPanel" size="panel" parts={['creator', 'deliverable', 'window', 'edits', 'caption', 'brief points', 'use', 'versions', 'history', 'talk']} />
}
export function ReviewContextPanelSkeleton(_props: ReviewContextPanelSkeletonProps) {
  return <Stub name="ReviewContextPanelSkeleton" size="panel" parts={['creator', 'deliverable', 'window', 'caption', 'brief points']} />
}
