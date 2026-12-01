import { Stub } from '@/platform/core/feedback/stub'
import type { BoardSkeletonProps } from './board.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function BoardSkeleton(_props: BoardSkeletonProps) {
  return <Stub name="BoardSkeleton" size="page" parts={['lane headers', '3 cards each']} />
}
