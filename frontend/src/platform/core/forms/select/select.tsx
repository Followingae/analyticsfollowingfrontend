import { Stub } from '@/platform/core/feedback/stub'
import type { SelectProps } from './select.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Select<V extends string>(_props: SelectProps<V>) {
  return <Stub name="Select" size="field" parts={['value', 'chevron']} />
}
