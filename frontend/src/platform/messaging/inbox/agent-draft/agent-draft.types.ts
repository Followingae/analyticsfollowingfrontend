import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { Outcome, Press } from '@/platform/data/act'
import type { Change } from '@/platform/data/confirm-spec'
import type { EntityRef } from '@/platform/lib/entity'
import type { AgentName } from '@/platform/messaging/inbox/agent-mark'
import type { VerbId } from '@/platform/state/verb'

/** A reply an agent prepared and a person must send, as the server sends it. */
export interface Draft extends Allowed {
  id: string
  source: AgentName
  text: string
  /** The agent's reason. */
  why: string | null
  since: string | null
  waits_for: EntityRef | null
  /** What goes with it, each of which can be taken out: "and book Fri 19:00". */
  actions: readonly { id: string; label: string }[]
  /** The creator wrote again since: sending asks once more. */
  stale: boolean
  /** What it would change of a booking, where it does. */
  changes?: readonly Change[]
  version: string
}
/** A draft that waits, just over the field, with a dashed edge because nothing has been sent: who drafted it, how long it waits, the words, editable in
 *  place, why, what goes with it as ticks, and Send, Edit and Discard. Sending asks with the server's card like every send. Nothing goes by itself.
 *  Where nothing here may send it, it is read only, with the way to where it was drafted. */
export interface AgentDraftProps {
  draft: Draft
  /** The verbs it presses. null: read only. */
  verbs: { send: VerbId; discard: VerbId } | null
  onSend: (words: { text: string; actions: readonly string[] }) => Promise<Outcome>
  onDiscard: () => void
  press?: Press | null
  /** Beside its age: the reply clock. */
  clock?: ReactNode
  /** Read only: where it was drafted. */
  href?: string | null
}
