import { Stub } from '@/platform/core/feedback/stub'
import type { StatusChipProps } from './status-chip.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function StatusChip<S extends string, V extends string | null>(_props: StatusChipProps<S, V>) {
  return <Stub name="StatusChip" size="chip" parts={['dot', 'label']} />
}
