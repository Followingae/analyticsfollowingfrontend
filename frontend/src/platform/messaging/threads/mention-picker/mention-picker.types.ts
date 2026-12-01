import type { ReadDef } from '@/platform/data/query'
import type { OwnerChoice, Owners, Teammate } from '@/platform/messaging/logging/owner-picker'

/** The people who may be named in a thread: the two special ones first, then whoever is in it already, the account team, everybody else. */
export interface Mentions extends Owners { special: readonly { key: 'onduty' | 'account'; person: Teammate }[]; here: readonly OwnerChoice[] }
/** The people to name, at the caret after an @. Six at a time, with a face, a name and a role. Two rows lead when they fit: whoever is on duty and the
 *  client's account manager. Somebody who is away shows their cover, who is offered. One who cannot open the record is shown with the sentence and
 *  cannot be chosen. Nobody fits: it closes and the @ stays as text. Naming somebody tells them at once, and quiet hours hold it. */
export interface MentionPickerProps {
  /** What was typed after the @. */
  text: string
  people: (text: string) => ReadDef<Mentions>
  onChoose: (person: Teammate) => void
  onDismiss: () => void
}
