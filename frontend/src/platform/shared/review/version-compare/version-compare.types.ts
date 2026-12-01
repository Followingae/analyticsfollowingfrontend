import type { EntityRef } from '@/platform/lib/entity'
import type { ReviewMedia } from '@/platform/shared/review/review-player'
import type { Pin } from '@/platform/shared/review/timecode-pin'
import type { Owner } from '@/platform/state/define'

/** One version of a piece. */
export interface ReviewVersion {
  id: string
  number: number
  uploadedAt: string
  media: readonly ReviewMedia[]
  caption: string | null
  /** The live post's screenshot, where the approved draft is held against what went out. */
  live?: boolean
}
/** Two versions side by side with the note that stands between them, its pins seeking both players to the same moment, and the two captions held
 *  against each other. With three or more versions each side has a picker. On a phone it is one player and a switch between the two. A decision
 *  is always taken on the newest version only, so nothing here decides. */
export interface VersionCompareProps {
  /** Its accessible name: "Versions of Reel 1 of 2". */
  label: string
  /** Oldest first, two at least. */
  versions: readonly ReviewVersion[]
  /** The ids of the two that are shown. */
  left: string
  right: string
  /** Given with three or more versions: another one is chosen for a side. */
  onPick?: (side: 'left' | 'right', id: string) => void
  /** The change note between the two: who asked, when, the words and the pins. null: none, as between an approved draft and its live post. */
  between: { by: EntityRef | Owner | null; at: string; note: string; pins: readonly Pin[] } | null
  /** side: two players. toggle: one player and a switch, on a phone. */
  form?: 'side' | 'toggle'
  /** V or Escape: back to the one player. */
  onClose: () => void
}
export interface VersionCompareSkeletonProps { form?: VersionCompareProps['form'] }
