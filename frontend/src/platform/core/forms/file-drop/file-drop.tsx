import { Stub } from '@/platform/core/feedback/stub'
import type { FileDropProps } from './file-drop.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function FileDrop({ children }: FileDropProps) {
  return <Stub name="FileDrop" size="tile" parts={['zone', 'files']}>{children}</Stub>
}
