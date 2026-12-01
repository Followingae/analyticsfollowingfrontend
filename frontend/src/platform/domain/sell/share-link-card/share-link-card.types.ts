import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'

/** One link that lets somebody outside see something of ours. */
export interface ShareLink extends RowBase {
  /** What it is for, in words: "Proposal for Brand Co". */
  purpose: string
  target: EntityRef | null
  address: string
  /** Who it is for: a record, or an address they wrote. */
  audience: EntityRef | string | null
  /** A value of the share_link map. */
  state: string | null
  expiresAt: string | null
  /** They must sign in to open it. */
  gated: boolean
  opens: number | null
  lastOpenedAt: string | null
  createdBy: EntityRef | null
  /** A picture of what they see, from our own store. */
  preview: string | null
}
/** A share link: what it is for, its address cut in the middle, who it is for, its state, how often it was opened, a way to copy it and a
 *  menu. Copying is instant and sends nothing. Sending it to a client is another action with its own confirm. Revoking asks first. */
export interface ShareLinkCardProps {
  link: ShareLink
  /** card: with a picture of what they see. inline: inside a confirm. */
  form?: 'row' | 'card' | 'inline'
  /** Given: the verbs the server grants on this link are offered. */
  onVerb?: (verb: 'copyLink' | 'shareLink' | 'extendLink' | 'revokeLink') => void
  /** Given: whether they must sign in can be switched. */
  onGate?: (on: boolean) => void
  press?: Press | null
}
export interface ShareLinkCardSkeletonProps { form?: ShareLinkCardProps['form'] }
