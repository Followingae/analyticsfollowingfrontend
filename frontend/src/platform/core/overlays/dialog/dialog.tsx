import { Stub } from '@/platform/core/feedback/stub'
import type { DialogProps } from './dialog.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Dialog({ children }: DialogProps) {
  return <Stub name="Dialog" size="panel" parts={['title', 'line', 'body', 'foot']}>{children}</Stub>
}
