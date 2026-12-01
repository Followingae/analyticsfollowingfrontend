import type { ReactNode } from 'react'
import type { QueueChoice, QueuePiece } from '@/platform/brand/queues/brand-review-queue'
import type { ListState } from '@/platform/core/lists/list-state'
import type { Act, Many, Together } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'
import type { CreatorIdentity } from '@/platform/shared/creators/identity'
import type { IndexProps } from '@/platform/templates/types'

export type CampaignSegment = 'to_review' | 'changes' | 'approved' | 'live'
type Maker = Pick<CreatorIdentity, 'id' | 'name' | 'handle' | 'image'> | null
/** The pieces of one creator, or of one kind of deliverable: then label names it and there is no creator. */
export interface PieceGroup { id: string; creator: Maker; label: string | null; pieces: readonly QueuePiece[] }
/** What a creator will hand in, while nothing was sent yet: "2 reels", and the UAE day it is expected. */
export interface ExpectedWork { id: string; creator: Maker; what: string; on: string | null }
/** One campaign's review: its rules, its counts, the pieces of the segment that is shown, and what is still to come. */
export interface CampaignReviewData {
  id: string
  name: string
  kind: 'managed' | 'app' | 'ugc'
  /** Working days of the window, and edits for each piece. */
  windowDays: number
  rounds: number
  counts: Readonly<Record<CampaignSegment, number>>
  groups: readonly PieceGroup[]
  /** Only while nothing was sent for review on this campaign. */
  expected: readonly ExpectedWork[]
  /** The campaigns under this one, each a choice of the filter. None: there is no filter. */
  subs: readonly QueueChoice[]
  /** The first piece to review here. null: none. */
  first: string | null
}
/** A campaign's Review tab, the same for every kind of campaign. It gives the Index template the line of the campaign's rules, four segments with
 *  their counts as views, the pieces grouped by creator or by deliverable, and "Review these". In To review a group can be chosen whole, and only
 *  the pieces this person may decide are taken. Before anything was sent it lists what is expected, and it never says it is clear. For a UGC
 *  campaign it draws files alone. A piece of a campaign under this one carries that campaign's name. */
export interface CampaignReviewTabProps {
  /** Made by the screen with campaignViews() and campaignFilters(). The grouping stands in its query, as group. */
  state: ListState
  read: Read<CampaignReviewData>
  /** Above everything: the header of the campaign. */
  cover: ReactNode
  /** The room at a piece, inside this campaign. */
  itemHref: (id: string) => string
  onStart: (id: string) => void
  onOpen: (id: string) => void
  approveMany: Act<Many, Together, 'approvePieces'>
  /** Draws the page: `(index) => <Index {...index} />`. */
  children: (index: IndexProps<QueuePiece>) => ReactNode
}
