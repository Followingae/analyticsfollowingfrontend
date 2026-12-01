import { Stub } from '@/platform/core/feedback/stub'
import type { ChaseSkeletonProps } from './chase-list.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function ChaseSkeleton(_props: ChaseSkeletonProps) {
  return <Stub name="ChaseSkeleton" size="page" parts={['4 figures', '10 rows']} />
}
