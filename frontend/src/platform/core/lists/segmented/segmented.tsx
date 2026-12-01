import { Stub } from '@/platform/core/feedback/stub'
import type { SegmentedProps } from './segmented.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Segmented<V extends string>(_props: SegmentedProps<V>) {
  return <Stub name="Segmented" size="control" parts={['options', 'thumb']} />
}
