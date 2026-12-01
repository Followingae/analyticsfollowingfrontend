import { Stub } from '@/platform/core/feedback/stub'
import type { FieldProps } from './field.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Field({ children }: FieldProps) {
  return <Stub name="Field" size="field" parts={['label', 'control', 'help or error']}>{children}</Stub>
}
