import type { BriefAnswers, BriefFlowOffer, BriefQuestion } from '@/platform/brand/briefs/brief-flow-in-shell'
import type { WorkingDays } from '@/platform/brand/briefs/timeline-field'

/** One question a screen. A tile answers and goes on after a moment, a field waits for Continue, and number keys choose a tile. The caller keeps only the
 *  open questions in the list, and says what follows. It draws the question and not the room around it: Back, Continue and Skip are the room's. */
export interface QuickBriefProps {
  /** The open questions, in order. */
  questions: readonly BriefQuestion[]
  /** The path of the one that is asked. */
  at: string
  answers: BriefAnswers
  /** Answers the helper filled and nobody has confirmed, by path. */
  proposed: readonly string[]
  offer: Pick<BriefFlowOffer, 'presets' | 'formats' | 'places'>
  working: WorkingDays | null
  /** An answer at a path. advance: a tile answered it whole, so the next question may come. */
  onAnswer: (path: string, value: unknown, advance: boolean) => void
  onConfirm: (path: string) => void
  /** The full form, at the step this question belongs to. */
  onMore: (path: string) => void
  /** What the server refused in this answer. null: nothing. */
  refusal?: string | null
}
export interface QuickBriefSkeletonProps { tiles?: number }
