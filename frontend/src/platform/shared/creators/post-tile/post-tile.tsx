import { Stub } from '@/platform/core/feedback/stub'
import type { PostTileProps, PostTileSkeletonProps } from './post-tile.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function PostTile(_props: PostTileProps) {
  return <Stub name="PostTile" size="tile" parts={['cover', 'type', 'figures', 'age']} />
}
export function PostTileSkeleton(_props: PostTileSkeletonProps) {
  return <Stub name="PostTileSkeleton" size="tile" parts={['cover']} />
}
