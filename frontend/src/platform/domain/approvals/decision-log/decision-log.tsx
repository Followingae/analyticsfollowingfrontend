import { Stub } from '@/platform/core/feedback/stub'
import type { DecisionLogProps, DecisionLogSkeletonProps } from './decision-log.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function DecisionLog(_props: DecisionLogProps) {
  return <Stub name="DecisionLog" size="panel" parts={['date', 'who', 'answer', 'about', 'note', 'where']} />
}
export function DecisionLogSkeleton(_props: DecisionLogSkeletonProps) {
  return <Stub name="DecisionLogSkeleton" size="panel" parts={['lines']} />
}
