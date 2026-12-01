import type { EntityRef } from '@/platform/lib/entity'
import type { ReviewWindow } from '@/platform/shared/review/review-window-countdown'
import type { Owner } from '@/platform/state/define'

/** The rules of review for a client, or for one campaign of theirs. */
export interface ReviewRules {
  /** Working days a client has. */
  windowDays: number
  /** Edits a client may ask for, by how the creator is rewarded. */
  roundsBarter: number
  roundsPaid: number
  /** The client is asked to confirm posts and visits too. */
  proofs: boolean
  /** What happens when the window passes: the account manager chases, or the piece is approved under the signed terms. */
  lapse: 'chase' | 'deemed'
  /** deemed: the agreement and its clause. */
  agreementId: string | null
  clause: string | null
}
/** The fields of the review rules, as a section of the form around it: the window in working days with a preview of a piece that is sent now,
 *  the edit rounds, whether proofs are confirmed, what happens when the window passes, and one read-only line on how this client is reminded.
 *  It takes its values by name from the form it stands in. Approval by silence is leadership's to choose and exists only with a signed
 *  agreement on file. A change never moves what was sent already. */
export interface ReviewWindowSettingProps {
  /** client: the client's default. campaign: one campaign's own. app: a step of setting up an App Campaign. */
  form: 'client' | 'campaign' | 'app'
  /** Before each field's name in the form around it: "review" makes "review.windowDays". */
  name?: string
  /** A piece that is sent now with the days that are typed, as the server counts it. null: not known yet. */
  preview: ReviewWindow | null
  /** campaign: the client's default. A field that differs from it says so. */
  inherited?: ReviewRules | null
  /** campaign: it follows the client's default, and its fields are closed until Change is pressed. */
  following?: boolean
  onChangeOwn?: () => void
  /** Approval by silence. may: this viewer may choose it. agreements: the signed ones on file. Without any the choice is not drawn. */
  deemed: { may: boolean; agreements: readonly EntityRef[] }
  /** How this client is reminded: by a person only, or by one bundled email. A fact of the client, not a field. */
  reminders: 'person' | 'automatic'
  /** Who set each value, by role, and when. */
  setBy?: Readonly<Partial<Record<keyof ReviewRules, { by: Owner; at: string }>>>
}
