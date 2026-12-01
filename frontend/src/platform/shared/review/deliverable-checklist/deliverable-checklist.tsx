import { Stub } from '@/platform/core/feedback/stub'
import type { DeliverableChecklistProps, DeliverableChecklistSkeletonProps } from './deliverable-checklist.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function DeliverableChecklist(_props: DeliverableChecklistProps) {
  return <Stub name="DeliverableChecklist" size="panel" parts={['circle', 'label', 'state', 'due', 'proof']} />
}
export function DeliverableChecklistSkeleton(_props: DeliverableChecklistSkeletonProps) {
  return <Stub name="DeliverableChecklistSkeleton" size="panel" parts={['circle', 'label']} />
}
