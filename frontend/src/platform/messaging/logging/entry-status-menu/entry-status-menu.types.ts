import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'
import type { VerbId } from '@/platform/state/verb'

/** A state of the log_entry map. */
export type EntryState = 'open' | 'in_progress' | 'waiting_on_client' | 'done' | 'wont_do'
/** How a client was told of what was done for them. */
export type ToldHow = 'in_group' | 'by_call' | 'by_email' | 'in_person' | 'not_yet'
/** One move. note: why not, or what happened. told: how the client was told of a finished request. */
export interface EntryMove { verb: Extract<VerbId, 'start' | 'waitOnClient' | 'markDone' | 'wontDo' | 'reopen' | 'tellClient'>; to: EntryState; note: string | null; told: ToldHow | null }
/** The state of an entry, and how it moves: its chip opens the five states, the present one ticked, each move only where the map has it and the
 *  server grants it. Won't do opens a field in place, "Why not?", and does not go without it: the button stays and the field takes the focus.
 *  Done offers one line, "What happened", and on a request how the client was told. Won't do is never red: declining work is a decision.
 *  row: on a phone, four segments and the fifth under More. A note and a decision have no state: not drawn. */
export interface EntryStatusMenuProps {
  state: string | null
  late: boolean
  since: string | null
  /** A request may say how the client was told. */
  request: boolean
  row: Allowed
  form?: 'chip' | 'row'
  onMove: (move: EntryMove) => void
  press?: Press | null
  /** The s of a list: the caller holds it open. Left out: it opens and closes by itself. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}
