import { Stub } from '@/platform/core/feedback/stub'
import type { QuickLogProps, QuickLogSkeletonProps } from './quick-log.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function QuickLog(_props: QuickLogProps) {
  return <Stub name="QuickLog" size="panel" parts={['kind', 'field', 'client', 'campaign', 'owner', 'due', 'labels', 'said on', 'original', 'next step', 'draft', 'log', 'log and add another']} />
}
export function QuickLogSkeleton(_props: QuickLogSkeletonProps) {
  return <Stub name="QuickLogSkeleton" size="panel" parts={['kind', 'field']} />
}
