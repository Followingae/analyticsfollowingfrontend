import { Stub } from '@/platform/core/feedback/stub'
import type { ZoomPanProps } from './zoom-pan.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ZoomPan({ children }: ZoomPanProps) {
  return <Stub name="ZoomPan" size="block" parts={['content', 'reset']}>{children}</Stub>
}
