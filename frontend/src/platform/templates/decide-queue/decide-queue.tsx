import { Stub } from '@/platform/core/feedback/stub'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { DecideProps } from './decide-queue.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Decide<R extends RowBase>(_props: DecideProps<R>) {
  return <Stub name="Decide" size="page" parts={['head', 'filters', 'grouped list', 'card', 'verbs and reason', 'media', 'bar for chosen rows']} />
}
