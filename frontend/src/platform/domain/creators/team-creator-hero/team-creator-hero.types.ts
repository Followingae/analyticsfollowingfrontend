import type { ReactNode } from 'react'
import type { Presses } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'
import type { TeamCreator } from '@/platform/domain/creators/team-creator-card'
import type { CreatorHeroData } from '@/platform/shared/creators/creator-hero'
import type { VerbId } from '@/platform/state/verb'

export interface TeamCreatorHeroData extends CreatorHeroData, Omit<TeamCreator, keyof CreatorHeroData> {
  /** Why they are held, in words, for the line under the flags. */
  holdWhy: string | null
}
/** CreatorHero with its slots filled for the team: the flags, the source with its word, the dot with its words, the owner, the line of a pause,
 *  and the actions beside the next one. It is the `hero` of the creator's Record. */
export interface TeamCreatorHeroProps {
  read: Read<TeamCreatorHeroData>
  compact: boolean
  /** From the Record template. */
  chip: ReactNode
  next: ReactNode
  more: ReactNode
  /** The actions that stand beside the next one, in order. One the server does not grant is not drawn. */
  verbs: readonly VerbId[]
  onVerb: (verb: VerbId) => void
  presses?: Presses
  onOpenPost?: (id: string) => void
}
export interface TeamCreatorHeroSkeletonProps { band?: boolean }
