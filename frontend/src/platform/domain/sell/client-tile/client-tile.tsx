import { Stub } from '@/platform/core/feedback/stub'
import type { ClientTileProps, ClientTileSkeletonProps } from './client-tile.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ClientTile(_props: ClientTileProps) {
  return <Stub name="ClientTile" size="block" parts={['logo', 'name', 'manager', 'now', 'counts']} />
}
export function ClientTileSkeleton(_props: ClientTileSkeletonProps) {
  return <Stub name="ClientTileSkeleton" size="block" parts={['logo', 'name', 'counts']} />
}
