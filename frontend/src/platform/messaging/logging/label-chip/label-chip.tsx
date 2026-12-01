import { Stub } from '@/platform/core/feedback/stub'
import type { LabelChipProps, LabelChipsProps } from './label-chip.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LabelChip(_props: LabelChipProps) {
  return <Stub name="LabelChip" size="chip" parts={['hash', 'word']} />
}
export function LabelChips(_props: LabelChipsProps) {
  return <Stub name="LabelChips" size="chip" parts={['labels', '+1']} />
}
