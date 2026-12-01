import type { ReactNode } from 'react'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'

/** One card of the record beside a conversation, made of domain parts by whoever knows them. A card without anything in it is not in the list. */
export interface ContextCard {
  id: string
  /** Over it, where it needs a name. */
  label?: string
  body: ReactNode
  /** media: the photo that fills the card. plain: in a card with its inset. */
  form?: 'media' | 'plain'
}
/** The record a conversation is about, beside it: its name with the way to open it, then cards: for a creator the photo with the figures over it, the
 *  booking with its next action, the visit, what they deliver, what went before, the entries that name them and the files. For a client their
 *  tile, their live campaigns and their open entries. A card without data is not drawn. It folds, and the choice is kept. The number of a creator
 *  is read only on a press, and by whoever may. A read that failed says so here alone: the conversation stays. */
export interface ContextPanelProps {
  of: EntityRef
  /** The photo, the booking, the visit and the rest, in their order. */
  read: Read<readonly ContextCard[]>
  folded: boolean
  onFold: (folded: boolean) => void
  /** Over the cards: steps the conversation asked for, two at most. */
  actions?: ReactNode
}
export interface ContextPanelSkeletonProps { media?: boolean; cards?: number }
/** The photo card of a creator: the picture fills it, with the followers and the band over its foot. A figure that is not known is not drawn. */
export interface ContextPhotoProps { name: string; image: string | null; followers: number | null; band: string | null }
