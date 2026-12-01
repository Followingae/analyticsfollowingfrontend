import { Stub } from '@/platform/core/feedback/stub'
import type { DecisionBarProps, DecisionBarSkeletonProps } from './decision-bar.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function DecisionBar(_props: DecisionBarProps) {
  return <Stub name="DecisionBar" size="bar" parts={['second answer', 'first answer', 'edits left', 'the decision']} />
}
export function DecisionBarSkeleton(_props: DecisionBarSkeletonProps) {
  return <Stub name="DecisionBarSkeleton" size="bar" parts={['two buttons']} />
}
