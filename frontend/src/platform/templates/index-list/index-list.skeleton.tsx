import { Stub } from '@/platform/core/feedback/stub'
import type { IndexSkeletonProps } from './index-list.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function IndexSkeleton(_props: IndexSkeletonProps) {
  return <Stub name="IndexSkeleton" size="page" parts={['head', 'views', 'figures', '12 rows']} />
}
