import { Stub } from '@/platform/core/feedback/stub'
import type { ListRowProps, ListRowSkeletonProps } from './list-row.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ListRow(_props: ListRowProps) {
  return <Stub name="ListRow" size="row-2" parts={['leading', 'title', 'meta', 'trailing', 'actions', 'menu']} />
}
export function ListRowSkeleton(_props: ListRowSkeletonProps) {
  return <Stub name="ListRowSkeleton" size="row-2" parts={['leading', 'title', 'meta']} />
}
