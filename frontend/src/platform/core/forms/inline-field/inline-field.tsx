import { Stub } from '@/platform/core/feedback/stub'
import type { InlineFieldProps } from './inline-field.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function InlineField({ children }: InlineFieldProps) {
  return <Stub name="InlineField" size="text" parts={['value', 'pencil']}>{children}</Stub>
}
