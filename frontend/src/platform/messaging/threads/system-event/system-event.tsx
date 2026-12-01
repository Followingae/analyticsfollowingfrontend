import { Stub } from '@/platform/core/feedback/stub'
import type { EarlierNotesProps, SystemEventProps } from './system-event.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function SystemEvent(_props: SystemEventProps) {
  return <Stub name="SystemEvent" size="row" parts={['glyph', 'sentence', 'time']} />
}
export function EarlierNotes(_props: EarlierNotesProps) {
  return <Stub name="EarlierNotes" size="block" parts={['label', 'text', 'when']} />
}
