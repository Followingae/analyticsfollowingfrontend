import { Stub } from '@/platform/core/feedback/stub'
import type { FormSectionProps } from './form-section.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function FormSection({ children }: FormSectionProps) {
  return <Stub name="FormSection" size="panel" parts={['title', 'line', 'fields']}>{children}</Stub>
}
