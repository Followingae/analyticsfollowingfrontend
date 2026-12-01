import type { BriefRow } from '@/platform/brand/briefs/my-briefs-list'
import type { Press } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'

/** What the ways into a brief know of this client. */
export interface BriefSummary {
  /** Drafts that are open, and the latest of them. */
  drafts: number
  draft: BriefRow | null
  /** The latest two that were sent. */
  latest: readonly BriefRow[]
  /** This person may write one. */
  mayWrite: boolean
  /** Creators can quote this client directly in the marketplace. */
  quotes: boolean
}
/** The way into a brief. header: New brief, and beside it Get creator quotes where that is on for this client. home: a quiet panel that invites a
 *  brief, or goes on with the one that was begun, over the latest two that were sent. invite: the same panel alone, on an empty list. With several
 *  drafts it opens the list at them. New brief is always a brief to Following and Get creator quotes always the marketplace: the two share no
 *  label, no glyph and no colour. A person who may not write sees nothing of it. A read that is not here draws nothing: today's element stands. */
export interface NewBriefEntryProps {
  read: Read<BriefSummary>
  form?: 'header' | 'home' | 'invite'
  /** Makes a draft and opens it. */
  onNew: () => void
  /** What useAct().on says of that press. Where too many drafts are open the server's sentence stands here. */
  press?: Press | null
  briefHref: (id: string) => string
  proposalHref: (proposalId: string) => string | null
  /** The list. */
  allHref: string
  /** The marketplace. null: not offered here. */
  quotesHref: string | null
}
export interface NewBriefEntrySkeletonProps { form?: NewBriefEntryProps['form'] }
