import { Stub } from '@/platform/core/feedback/stub'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { ChaseProps } from './chase-list.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Chase<R extends RowBase>(_props: ChaseProps<R>) {
  return <Stub name="Chase" size="page" parts={['head', 'blockers', 'presets and filters', 'groups by who it waits on', 'rows with one next action', 'sheet']} />
}
