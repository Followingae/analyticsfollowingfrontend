import { Stub } from '@/platform/core/feedback/stub'
import type { CreateSkeletonProps } from './create-flow.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function CreateSkeleton(_props: CreateSkeletonProps) {
  return <Stub name="CreateSkeleton" size="page" parts={['steps', 'form']} />
}
