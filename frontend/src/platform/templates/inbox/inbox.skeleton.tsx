import { Stub } from '@/platform/core/feedback/stub'
import type { InboxSkeletonProps } from './inbox.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function InboxSkeleton(_props: InboxSkeletonProps) {
  return <Stub name="InboxSkeleton" size="page" parts={['rail', '3 message groups']} />
}
