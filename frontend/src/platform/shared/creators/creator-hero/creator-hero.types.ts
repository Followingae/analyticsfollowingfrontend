import type { ReactNode } from 'react'
import type { Read } from '@/platform/data/query'
import type { CreatorPeekData } from '@/platform/shared/creators/creator-peek'
import type { CreatorAccount, CreatorSlots } from '@/platform/shared/creators/identity'

export interface CreatorHeroData extends CreatorPeekData {
  postsPerWeek: number | null
  /** Their accounts on other platforms. */
  accounts: readonly CreatorAccount[]
  /** Where the country comes from, in words, for its tooltip. */
  countryFrom: string | null
}
/** The head of a creator's page, built from their work: a band of up to six of their latest posts, the face over its foot, the name as the page's
 *  one h1, the handle, then the figures. It is the `hero` of the Record template, which hands it the chip and the actions it made. With fewer than
 *  three posts the band is not drawn and no gap is left. A contact without an account gets a phone-first head. While the record is read it is
 *  drawn from what the row that opened it already knew. */
export interface CreatorHeroProps extends Pick<CreatorSlots, 'reliability' | 'source' | 'flags' | 'owner' | 'actions'> {
  read: Read<CreatorHeroData>
  /** The bar it folds to once the figures have scrolled away: the face, the name, the chip and the next action. */
  compact: boolean
  /** From the Record template: the state chip, the next action and the More menu. */
  chip: ReactNode
  next: ReactNode
  more: ReactNode
  /** One line under the flags: paused or off the lists, until when and why, and the way to lift it. */
  notice?: ReactNode
  /** Beside the name while the figures are measured. */
  analysing?: ReactNode
  /** Given: a cell of the band opens its post large. */
  onOpenPost?: (id: string) => void
}
export interface CreatorHeroSkeletonProps { band?: boolean }
