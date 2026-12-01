import { Stub } from '@/platform/core/feedback/stub'
import type { LiveDayBoardProps, LiveDayBoardSkeletonProps, LiveDayTileProps } from './live-day-board.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LiveDayBoard(_props: LiveDayBoardProps) {
  return <Stub name="LiveDayBoard" size="page" parts={['figures', 'tiles', 'standbys']} />
}
export function LiveDayTile(_props: LiveDayTileProps) {
  return <Stub name="LiveDayTile" size="block" parts={['photo', 'name', 'slot', 'state band']} />
}
export function LiveDayBoardSkeleton(_props: LiveDayBoardSkeletonProps) {
  return <Stub name="LiveDayBoardSkeleton" size="page" parts={['figures', 'tiles']} />
}
