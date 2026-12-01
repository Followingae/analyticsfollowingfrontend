import type { Press } from '@/platform/data/act'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { EntityRef } from '@/platform/lib/entity'
import type { LoggedAs } from '@/platform/messaging/logging/entry-chip'
import type { Teammate } from '@/platform/messaging/logging/owner-picker'
import type { QuickSeed } from '@/platform/messaging/logging/quick-log'
import type { VerbId } from '@/platform/state/verb'

/** A message nobody could place by itself. placed: where it belongs. conversation: where it can be answered. */
export interface DeskRow extends RowBase { placed: EntityRef | null; conversation: string | null; assigned: Teammate | null; logged: LoggedAs | null }
/** What can be done with a row of the desk, on hover and focus, and in the foot of its sheet: open the conversation, log it, give it to somebody, say where
 *  it belongs. What is not placed can only be placed and given; what is a client's is logged; what is a creator's also opens. Logging marks it
 *  handled. The rest of its verbs stand behind three dots. */
export interface DeskRowActionsProps {
  row: DeskRow
  form?: 'bar' | 'foot'
  /** null: it cannot be logged. */
  seed: QuickSeed | null
  onOpenThread: () => void
  onAssign: () => void
  onPlace: () => void
  /** Behind the dots, in menu order. */
  verbs: readonly VerbId[]
  onVerb: (verb: VerbId) => void
  press?: Press | null
}
