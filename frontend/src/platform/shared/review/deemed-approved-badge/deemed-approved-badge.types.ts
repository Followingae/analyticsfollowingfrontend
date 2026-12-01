import type { EntityRef } from '@/platform/lib/entity'
import type { Owner } from '@/platform/state/define'

/** The term of a signed agreement under which silence approves. It exists only where leadership ticked it on the campaign. */
export interface DeemedTerm {
  /** When the window ended. */
  at: string
  /** The clause as the agreement numbers it. */
  clause: string | null
  /** The clause's own words, quoted. */
  words: string | null
  /** The agreement. A client gets a link to their own copy. */
  agreement: EntityRef | null
  /** The role that ticked the term on the campaign. The team's to read. */
  tickedBy?: Owner | null
}
/** That a piece was approved by the terms and not by a person: a neutral chip, the moment and the clause under it, and the clause's words on a
 *  press. Neutral on purpose: a fact of the agreement, neither a celebration nor a warning. null: the campaign has no such term, nothing is drawn. */
export interface DeemedApprovedBadgeProps {
  term: DeemedTerm | null
  /** caption: the chip and its line. chip: the chip alone, on cards. */
  form?: 'caption' | 'chip'
  /** Left out: a client reads it. */
  side?: 'brand' | 'team'
}
