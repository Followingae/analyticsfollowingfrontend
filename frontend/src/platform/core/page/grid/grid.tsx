import { Stub } from '@/platform/core/feedback/stub'
import type { GridProps } from './grid.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Grid({ children }: GridProps) {
  return <Stub name="Grid" size="panel" parts={['columns']}>{children}</Stub>
}
