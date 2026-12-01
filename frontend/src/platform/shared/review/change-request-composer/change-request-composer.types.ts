import type { ReactNode } from 'react'
import type { Outcome, Press } from '@/platform/data/act'
import type { StoredFile } from '@/platform/data/ports'
import type { EntityRef } from '@/platform/lib/entity'
import type { Pin, PinAnchor } from '@/platform/shared/review/timecode-pin'

/** What is asked to change: the note, its pins with their own short notes, and references: files, and links as they were pasted. Five of each. */
export interface ChangeRequest { note: string; pins: readonly Pin[]; files: readonly StoredFile[]; links: readonly string[] }
/** Where a change is asked for: a heading, the composer's field, the pins added so far, and the quiet tools that add a pin at the playhead or
 *  a reference. Send is drawn once there is something to send. It says when this is the last edit. Leaving it keeps the draft on the item.
 *  The note reaches the creator through the team, in the team's words where they choose, and never by itself. */
export interface ChangeRequestComposerProps {
  /** brand: the client asks. team: the team writes down what the client asked for somewhere else. */
  form?: 'brand' | 'team'
  /** The piece: files belong to it and the draft is kept on it. */
  subject: EntityRef
  /** Where its draft is kept. null: it keeps none. */
  place: string | null
  pins: readonly Pin[]
  onPins: (pins: readonly Pin[]) => void
  /** Where the player stands now. Given with onPinHere: "Pin at 0:12" is offered. null: nothing is playing. */
  playhead?: PinAnchor | null
  onPinHere?: () => void
  /** One press writes them into the note: points of the brief that are not ticked, checks of the caption that are missing. */
  quick?: readonly string[]
  /** Edits allowed and used on this piece. null: not known, and nothing is said about the last edit. */
  rounds: { allowed: number; used: number } | null
  /** team: how the client said it, above the note. */
  via?: ReactNode
  onSend: (request: ChangeRequest) => Promise<Outcome>
  onCancel: () => void
  press?: Press | null
}
