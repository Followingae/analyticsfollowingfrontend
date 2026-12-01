import type { ReactNode } from 'react'
import type { Platform } from '@/platform/bridge/deliverables'

/** Who a creator is, as every creator component takes it. Unknown is null: a contact without an account has no handle,
 *  an account without a display name has no name. */
export interface CreatorIdentity {
  id: string
  /** The display name as the creator wrote it. It may be Arabic. */
  name: string | null
  /** Without the at sign. null: a contact only. */
  handle: string | null
  /** Our own store, or nothing: the initials are drawn. */
  image: string | null
  /** A private account: a small lock in the handle line. */
  locked?: boolean
}
/** Another account of the same person. href: the profile's address as the server sends it. null: no link. */
export interface CreatorAccount { platform: Platform; handle: string; href: string | null }
/** What a shared creator part may not know. A team part of domain fills them. On a client's page they stay empty and nothing is drawn in their place. */
export interface CreatorSlots {
  reliability?: ReactNode
  source?: ReactNode
  flags?: ReactNode
  price?: ReactNode
  rates?: ReactNode
  bookings?: ReactNode
  owner?: ReactNode
  actions?: ReactNode
}
/** The name and handle lines of a creator, used by every creator component. What the creator typed keeps its own direction, a handle always runs
 *  left to right, and a name that does not fit is cut with the whole of it in a tooltip. Neither a name nor a handle: nothing is drawn. */
export interface IdentityProps {
  who: Pick<CreatorIdentity, 'name' | 'handle' | 'locked'>
  /** lines: the name over the handle. line: both on one line. handle: the handle alone, where a face stands beside it. */
  form?: 'lines' | 'line' | 'handle'
  /** row: label over caption. card: on a tile. header: heading over caption, in a peek or a sheet. title: the title step of a page, and the name is its h1. */
  size?: 'row' | 'card' | 'header' | 'title'
  /** Over a photograph: the photo ink. */
  onPhoto?: boolean
  /** After the name, on its line: a reliability dot. */
  after?: ReactNode
  /** Other accounts of the person, as small channel marks after the handle. */
  accounts?: readonly CreatorAccount[]
}
