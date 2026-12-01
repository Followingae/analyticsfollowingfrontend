import { Stub } from '@/platform/core/feedback/stub'
import type { LabelManagerProps, LabelManagerSkeletonProps } from './label-manager.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LabelManager(_props: LabelManagerProps) {
  return <Stub name="LabelManager" size="panel" parts={['title', 'count', 'labels', 'meaning', 'quiet hours', 'uses', 'retire', 'add', 'retired']} />
}
export function LabelManagerSkeleton(_props: LabelManagerSkeletonProps) {
  return <Stub name="LabelManagerSkeleton" size="panel" parts={['labels']} />
}
