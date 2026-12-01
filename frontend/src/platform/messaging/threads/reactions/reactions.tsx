import { Stub } from '@/platform/core/feedback/stub'
import type { ReactionPickerProps, ReactionsProps } from './reactions.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Reactions(_props: ReactionsProps) {
  return <Stub name="Reactions" size="chip" parts={['glyph', 'count', 'add']} />
}
export function ReactionPicker(_props: ReactionPickerProps) {
  return <Stub name="ReactionPicker" size="chip" parts={['8 glyphs']} />
}
