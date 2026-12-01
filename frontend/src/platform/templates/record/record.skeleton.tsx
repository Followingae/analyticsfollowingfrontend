import { Stub } from '@/platform/core/feedback/stub'
import type { RecordSkeletonProps } from './record.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function RecordSkeleton(_props: RecordSkeletonProps) {
  return <Stub name="RecordSkeleton" size="page" parts={['mark', 'name', 'facts', 'tabs', 'tab']} />
}
