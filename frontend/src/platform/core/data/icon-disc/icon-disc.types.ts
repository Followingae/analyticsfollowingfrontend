import type { IconKey } from '@/platform/icons/map'
import type { Tone } from '@/platform/state/define'

/** A glyph in a round disc. Neutral for every kind of record: colour is for a state. */
export interface IconDiscProps {
  icon: IconKey
  /** 24 in a toast or a section, 32 in a list, 40 on a card, 56 in a header. */
  size?: 24 | 32 | 40 | 56
  /** A tone only when the disc itself carries a state, such as the check of a clear queue. brand: the done moment. */
  tone?: Tone | 'brand'
  /** Its name, when no word stands beside it. Without one it is decoration. */
  alone?: string
}
