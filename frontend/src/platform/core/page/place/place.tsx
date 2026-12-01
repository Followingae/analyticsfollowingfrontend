import { Stub } from '@/platform/core/feedback/stub'
import type { PlaceProps } from './place.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Place({ children }: PlaceProps) {
  return <Stub name="Place" size="chip" parts={['x', 'y', 'w', 'h']}>{children}</Stub>
}
