import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { ContentItem, ContentItemCardProps, ContentItemCardSkeletonProps } from './content-item-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ContentItemCard(_props: ContentItemCardProps) {
  return <Stub name="ContentItemCard" size="block" parts={['media', 'version', 'creator', 'deliverable', 'state', 'review line', 'actions']} />
}
export function ContentItemCardSkeleton(_props: ContentItemCardSkeletonProps) {
  return <Stub name="ContentItemCardSkeleton" size="block" parts={['media', 'creator']} />
}
/** The same facts as columns, for a table. Not built yet: none. */
export function columns(): readonly Column<ContentItem>[] {
  return []
}
