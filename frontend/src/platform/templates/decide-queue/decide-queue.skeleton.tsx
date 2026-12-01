import { Stub } from '@/platform/core/feedback/stub'
import type { DecideSkeletonProps } from './decide-queue.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function DecideSkeleton(_props: DecideSkeletonProps) {
  return <Stub name="DecideSkeleton" size="page" parts={['8 items', '1 card']} />
}
