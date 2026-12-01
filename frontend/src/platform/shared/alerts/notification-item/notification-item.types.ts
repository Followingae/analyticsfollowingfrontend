import type { ReactNode } from 'react'
import type { EntityRef } from '@/platform/lib/entity'

/** One alert as the server sends it. Its sentence is the catalogue's, one template per kind, in parts: its own words, and the people and records
 *  it names. It never holds an amount and never a client's quoted words. */
export interface Notice {
  id: string
  /** The catalogue's key: assigned, mentioned, due_soon, overdue, waiting_on_client, done, comment, creator_chat, client_email and the rest.
   *  One that is not known here draws the plain bell and is reported once. */
  kind: string
  /** null: the system did it, and the kind's glyph stands in a disc. */
  actor: EntityRef | null
  /** The sentence in reading order. */
  parts: readonly (string | EntityRef)[]
  at: string
  unread: boolean
  /** The exact thing it is about. Its address is the reader's own: a client's alert can only lead to a page of theirs. null: it opens nothing. */
  about: EntityRef | null
  /** Several alerts on one thing, folded into this one: "3 updates on Request 1042". */
  group?: readonly Omit<Notice, 'group'>[]
}
/** One row of the alerts: a mark, the sentence with the actor and the thing in weight, the time, and a dot while it is unread. A press opens the
 *  exact thing and marks it read. A folded group opens in place. On a client's page it reads in their words and names nobody of the team. */
export interface NotificationItemProps {
  notice: Notice
  /** brand: a client reads it. */
  form?: 'staff' | 'brand'
  /** On the second line, after the time: the chip of the entry it is about. */
  chip?: ReactNode
  /** Opens it: the caller marks it read. */
  onOpen: (notice: Notice) => void
  /** Marks it read without opening it. */
  onRead?: (id: string) => void
  /** The keyboard is on it. */
  focused?: boolean
}
export interface NotificationItemSkeletonProps { count?: number }
