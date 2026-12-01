import { Stub } from '@/platform/core/feedback/stub'
import type { HomeSkeletonProps } from './home.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function HomeSkeleton(_props: HomeSkeletonProps) {
  return <Stub name="HomeSkeleton" size="page" parts={['greeting', '3 cards', '4 figures', '6 rows']} />
}
