import { Stub } from '@/platform/core/feedback/stub'
import type { RadioProps } from './radio.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Radio<V extends string>(_props: RadioProps<V>) {
  return <Stub name="Radio" size="tile" parts={['question', 'options']} />
}
