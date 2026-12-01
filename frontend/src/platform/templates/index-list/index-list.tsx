import { Stub } from '@/platform/core/feedback/stub'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { IndexProps } from './index-list.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Index<R extends RowBase>(_props: IndexProps<R>) {
  return <Stub name="Index" size="page" parts={['cover', 'head', 'views', 'strip', 'chart', 'filters', 'table, rows or tiles', 'bulk bar', 'sheet']} />
}
