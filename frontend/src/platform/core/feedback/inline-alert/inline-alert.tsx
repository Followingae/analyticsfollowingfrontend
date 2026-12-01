import { Stub } from '@/platform/core/feedback/stub'
import type { InlineAlertProps } from './inline-alert.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function InlineAlert({ children }: InlineAlertProps) {
  return <Stub name="InlineAlert" size="row" parts={['glyph', 'sentence', 'action', 'close']}>{children}</Stub>
}
