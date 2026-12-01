import { Stub } from '@/platform/core/feedback/stub'
import type { RecordProps } from './record.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Record<S extends string>(_props: RecordProps<S>) {
  return <Stub name="Record" size="page" parts={['back', 'header or hero', 'stages', 'tabs', 'panel', 'rail']} />
}
