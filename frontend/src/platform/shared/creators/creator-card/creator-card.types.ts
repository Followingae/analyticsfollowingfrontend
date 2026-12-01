import type { AnalyticsProgress } from '@/platform/shared/creators/analytics-status'
import type { CreatorIdentity, CreatorSlots } from '@/platform/shared/creators/identity'
import type { Post } from '@/platform/shared/creators/post-tile'
import type { SizeBandKey } from '@/platform/shared/creators/size-band'

/** The least a creator part needs: enough for a face, a handle and a count. */
export interface CreatorBrief extends CreatorIdentity {
  followers: number | null
  /** A value of the creator map. A chip only where it is not the quiet state, and never on a client's page. */
  stage: string | null
}
/** What a creator part may show to anybody who may see the creator at all. Nothing of ours is in it: no price, no note, no source, no record of
 *  how reliable they are. Those arrive as slots, from a team part. */
export interface CreatorFacts extends CreatorBrief {
  /** In percent: 4.2 reads "4.2%". */
  engagement: number | null
  band: SizeBandKey | null
  /** Two letters. */
  country: string | null
  /** Set by us. */
  categories: readonly string[]
  /** Measured from their content. */
  inferred: readonly string[]
  /** Newest first, our own store only. The first is the photograph of a tile, the next three its strip. */
  posts: readonly Post[]
  /** While the figures are measured. null: measured, or never asked. */
  analysing: AnalyticsProgress | null
}
interface Base extends Pick<CreatorSlots, 'reliability' | 'source' | 'flags' | 'price' | 'owner' | 'actions'> {
  /** The creator's own page. null: it goes nowhere, as on a client's page. */
  href: string | null
  /** A plain press on the link, where it opens a sheet: the address is still its own. */
  onOpen?: () => void
  /** null: it cannot be chosen here at all, and no control is drawn. */
  selected?: boolean | null
  /** range: Shift was held. */
  onSelect?: (on: boolean, range: boolean) => void
  /** Why it cannot be chosen now. The control stays, keeps the focus and says so. */
  blocked?: string | null
  /** It is chosen already and cannot be taken back here: the words beside its check. */
  taken?: string | null
  /** The keyboard is on it. */
  focused?: boolean
  /** false: no peek, where it stands inside one. */
  peek?: boolean
  /** In the first row of a page: its picture is asked for at once. */
  first?: boolean
}
/** A creator, photo-led. tile: a 3:4 photograph with the figures, the name and the handle on its scrim, a strip of the next three posts, then
 *  the band, the country and the categories. row: one line of a list. mini: a face, the handle and the followers, in pickers and lines.
 *  unfurl: the mini with three posts, for a link in a message. The whole of it is one link to the creator, where links are on.
 *  A paused creator is drawn without colour, one who is off the lists paler still. A figure that was not measured is not drawn. */
export type CreatorCardProps = Base & (
  | { form?: 'tile' | 'row'; creator: CreatorFacts }
  | { form: 'mini'; creator: CreatorBrief }
  | { form: 'unfurl'; creator: CreatorBrief & Pick<CreatorFacts, 'posts'> })
export interface CreatorCardSkeletonProps { form?: 'tile' | 'row' | 'mini' | 'unfurl'; count?: number }
