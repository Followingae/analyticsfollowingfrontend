import type { ReactNode } from 'react'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { EntityRef } from '@/platform/lib/entity'
import type { Tone } from '@/platform/state/define'

/** A client as a list shows one. */
export interface ClientSummary extends RowBase {
  name: string
  /** Our own store. */
  logo: string | null
  /** A value of the client map. */
  state: string | null
  manager: EntityRef | null
  /** The one most pressing fact, in the server's words, with its tone. mine: it waits on the viewer. */
  now: { line: string; tone: Tone; mine: boolean } | null
  live: number | null
  proposalsOut: number | null
  asksOpen: number | null
  /** What they owe. Drawn only for a viewer who sees that side. */
  unpaidCents?: number | null
  lastTouch: string | null
  /** Emails of theirs nobody has read. */
  unread: number | null
}
/** A client. tile: the logo, the name, the account manager, the one line that matters now, and three small counts. row: the same facts on one
 *  line. mark: the logo and the name alone, for headers and chips. A prospect has no counts. The whole of it is one link to the client. */
export interface ClientTileProps {
  client: ClientSummary
  form?: 'tile' | 'row' | 'mark'
  /** The client's record. null: it goes nowhere. */
  href: string | null
  onOpen?: () => void
  focused?: boolean
  /** row: the row menu. */
  menu?: ReactNode
}
export interface ClientTileSkeletonProps { form?: ClientTileProps['form']; count?: number }
