import { Stub } from '@/platform/core/feedback/stub'
import type { RoomProps } from './room.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Room(_props: RoomProps) {
  return <Stub name="Room" size="page" parts={['bar', 'stage', 'side', 'foot']} />
}
