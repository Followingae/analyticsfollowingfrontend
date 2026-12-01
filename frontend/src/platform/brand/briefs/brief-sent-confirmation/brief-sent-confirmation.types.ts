import type { BriefStop } from '@/platform/shared/briefs/brief-status-timeline'

interface Shared {
  /** null: it has no name yet. */
  name: string | null
  sentAt: string
  /** A value of the brief map. */
  state: string | null
  stops: Readonly<Partial<Record<BriefStop, string>>>
}
/** The moment after a brief was sent, once: the button draws in to a disc with a check, "Brief sent", the name, and where it stands now. Coming back to
 *  the address shows the brief itself and not this again. The room turns light as it is left. account: somebody who is signed in, with the list and
 *  the home as two quiet ways on. link: somebody with the link alone, who reads that we will be in touch, and by whom where that is known. */
export type BriefSentConfirmationProps =
  | (Shared & { form?: 'account'; briefsHref: string; homeHref: string })
  | (Shared & { form: 'link'; manager: { name: string; image: string | null } | null })
