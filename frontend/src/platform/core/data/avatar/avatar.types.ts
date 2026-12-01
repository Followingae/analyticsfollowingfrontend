import type { Tone } from '@/platform/state/define'

/** The sizes of a face and of an organisation's tile. 32 in a row (24 compact, 40 on touch), 40 in a thread, 56 in a header. */
export type AvatarSize = 20 | 24 | 32 | 40 | 56 | 72 | 96
/** A person: a round picture from our own store, or two initials on fill. An address that is not ours is refused and never asked for. */
export interface AvatarProps {
  /** For the initials and, where it stands alone, its name. */
  name: string
  /** Our own store, or nothing. */
  image?: string | null
  size?: AvatarSize
  /** A ring in the tone of the person's stage. Drawn from 32 up. */
  ring?: Tone | null
  /** A member of the team who is here now, or away. */
  presence?: 'here' | 'away' | null
  /** Over a photograph: a ring in the photo ink. */
  onPhoto?: boolean
  /** Its name stands beside it in words, so the picture is decoration. Left out: the picture carries the name. */
  beside?: boolean
}
