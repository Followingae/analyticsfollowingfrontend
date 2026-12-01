import { Stub } from '@/platform/core/feedback/stub'
import type { RoomSkeletonProps } from './room.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function RoomSkeleton(_props: RoomSkeletonProps) {
  return <Stub name="RoomSkeleton" size="page" parts={['bar', 'stage']} />
}
