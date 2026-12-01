import type { AvatarSize } from '@/platform/core/data/avatar'

/** A creator's face: the core Avatar from our own store, or two initials on fill. What it adds is the ring: from 32 up, in the tone of the stage,
 *  and only where the stage needs attention. A quiet stage draws none, so colour stands only where something is wrong. On a client's page no ring
 *  is drawn. An address that is not ours is never asked for. */
export interface CreatorAvatarProps {
  /** For the initials. null: the handle stands in. */
  name: string | null
  /** Its name where it stands alone. */
  handle: string | null
  image?: string | null
  size?: AvatarSize
  /** A value of the creator map. null: not known, no ring. */
  stage?: string | null
  /** Chosen in a picker: the selection ring takes the place of the stage ring. */
  selected?: boolean
  /** A small dot at the foot: this person is here now, or wrote something nobody has read. */
  dot?: 'here' | 'unread' | null
  /** Over a photograph: a ring in the photo ink. */
  onPhoto?: boolean
  /** The name stands beside it in words, so the picture is decoration. */
  beside?: boolean
}
