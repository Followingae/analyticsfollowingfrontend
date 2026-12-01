/** One thing the brief asked the caption to hold, and whether it does. found and missing are exact matches of the text, whatever the case, and
 *  never a guess. by_hand: it cannot be read from a draft, such as the paid partnership label, so a person of the team confirms it. */
export interface CaptionCheck { id: string; label: string; result: 'found' | 'missing' | 'by_hand' | 'confirmed' }
/** The caption of a piece as the creator wrote it, with its mentions and tags in weight, and under it the checks from the brief, the missing ones
 *  first. Long captions fold. As a diff it shows what changed against the caption before. No caption: not drawn. */
export interface CaptionBlockProps {
  caption: string | null
  checks: readonly CaptionCheck[]
  /** full: the caption and its checks. compact: three lines of caption. diff: against `before`, inside a comparison. */
  form?: 'full' | 'compact' | 'diff'
  /** diff: the caption of the version before. */
  before?: string | null
  /** Given: a missing check offers "Add to my note", which hands the check to whoever writes the change note. */
  onAdd?: (check: CaptionCheck) => void
  /** Given: the team ticks what can only be checked by hand. */
  onConfirm?: (id: string, on: boolean) => void
}
