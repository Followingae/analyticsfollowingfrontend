import { Stub } from '@/platform/core/feedback/stub'
import type { LandmarkProps } from './landmark.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Landmark({ children }: LandmarkProps) {
  return <Stub name="Landmark" size="block" parts={['main region']}>{children}</Stub>
}
