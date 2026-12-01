import { Stub } from '@/platform/core/feedback/stub'
import type { DocumentSkeletonProps } from './document.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function DocumentSkeleton(_props: DocumentSkeletonProps) {
  return <Stub name="DocumentSkeleton" size="page" parts={['lines']} />
}
