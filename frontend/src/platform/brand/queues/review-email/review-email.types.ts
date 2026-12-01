import type { ReactNode } from 'react'
import type { EntityRef } from '@/platform/lib/entity'

/** What the review email says. It holds no amount, no caption and no note anybody wrote about a piece. */
export interface ReviewEmailData {
  brand: EntityRef
  /** How many pieces wait, and the campaign. null: several campaigns. */
  count: number
  campaign: string | null
  /** When the soonest is due. null: no window runs, and the line leaves it out. */
  due: string | null
  /** Four at most, the newest campaign first. Each picture is a copy of ours. */
  pieces: readonly { id: string; poster: string | null; creator: string | null; deliverable: string }[]
  /** automatic: signed by the team, one a working day. team: written by the account manager, with a line of their own. */
  from: { is: 'automatic' } | { is: 'team'; signed: string; line: string | null }
  /** The room at the soonest piece. */
  href: string
  /** Where email choices are changed. */
  choicesHref: string
  /** Why this person gets it. */
  why: string
}
export interface ReviewEmailMail { subject: string; html: string }
/** The email that asks a client to look: a headline with the count, the campaign and the day, up to four posters, one button. The server makes the
 *  one that is sent. This draws the same markup, so a preview and the Kit look like it, and gives it to a frame: nothing of an email is ever drawn
 *  into a page of ours. Nothing can be sent from here. An email that was held back or came back draws nothing: the server writes that on the
 *  client's record. */
export interface ReviewEmailProps {
  email: ReviewEmailData
  /** Puts it into a frame of its own. */
  children: (mail: ReviewEmailMail) => ReactNode
}
