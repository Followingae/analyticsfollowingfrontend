import { Stub } from '@/platform/core/feedback/stub'
import type { SearchFieldProps, SearchTriggerProps } from './search-field.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function SearchField(_props: SearchFieldProps) {
  return <Stub name="SearchField" size="field" parts={['glyph', 'text', 'clear']} />
}
export function SearchTrigger(_props: SearchTriggerProps) {
  return <Stub name="SearchTrigger" size="field" parts={['glyph', 'label', 'key']} />
}
