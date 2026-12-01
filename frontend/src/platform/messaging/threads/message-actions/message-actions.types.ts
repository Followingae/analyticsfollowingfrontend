import type { Press } from '@/platform/data/act'
import type { LoggedAs } from '@/platform/messaging/logging/entry-chip'
import type { QuickSeed } from '@/platform/messaging/logging/quick-log'
import type { Message } from '@/platform/messaging/threads/message-row'
import type { ReactionGlyph } from '@/platform/messaging/threads/reactions'

/** What can be done with one line: react, the person's three most used signs, log it, copy its link, and the rest behind three dots. A bar over the row
 *  on hover and focus, a sheet after a long press with large targets and "Log this" first. Edit and Delete stand on one's own comments only;
 *  removing somebody else's is leadership's, with a reason. On what already left for a creator or a client neither stands, ever. */
export interface MessageActionsProps {
  message: Message
  form?: 'bar' | 'sheet'
  /** The three signs the person uses most. None: the bar starts with the picker. */
  recent?: readonly ReactionGlyph[]
  onReact?: (glyph: ReactionGlyph, on: boolean) => void
  /** What the quick log is opened with. null: this line cannot be logged. */
  seed: QuickSeed | null
  onOpenEntry?: (entry: LoggedAs) => void
  /** The address of the line. null: it has none. */
  link: string | null
  /** Left out: not this person's, or not on this kind of line. */
  onEdit?: () => void
  onDelete?: () => void
  /** Leadership's. */
  onRemove?: () => void
  /** A conversation: everything from here on is unread again. */
  onUnread?: () => void
  /** A thread: its line that is logged cannot be deleted, with the sentence. */
  blocked?: string | null
  press?: Press | null
  onClose?: () => void
}
