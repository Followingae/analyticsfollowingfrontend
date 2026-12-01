import type { AvatarSize } from '@/platform/core/data/avatar'
import type { Kind } from '@/platform/lib/entity'

/** An organisation: a rounded square on a white plate in both themes, with its logo from our own store, or its first letter on fill.
 *  Round is a person, square is an organisation. For a record that is neither (a proposal, an invoice) it draws the kind's glyph. */
export interface EntityTileProps {
  name: string
  image?: string | null
  /** A record that has no logo of its own: its kind's glyph stands in the tile. */
  kind?: Kind
  size?: AvatarSize
  /** Its name stands beside it in words, so the tile is decoration. */
  beside?: boolean
  /** A brand of this client, small over the corner. */
  child?: { name: string; image?: string | null } | null
}
