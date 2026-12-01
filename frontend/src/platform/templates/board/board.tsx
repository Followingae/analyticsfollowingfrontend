import { Stub } from '@/platform/core/feedback/stub'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { BoardProps } from './board.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Board<R extends RowBase, S extends string>(_props: BoardProps<R, S>) {
  return <Stub name="Board" size="page" parts={['head', 'views', 'filters', 'above', 'lanes with counts and totals', 'cards', 'sheet']} />
}
