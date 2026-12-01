/** The one empty state there is, and only where a person must know a queue is clear: a check, the queue's own sentence, what comes next,
 *  and when it was last checked. Drawn only after a read that succeeded, without a filter. A template's Clear is its line and its next. */
export interface QueueClearProps {
  /** "Nothing waiting on you." */
  line: string
  /** What is known to come: "Next: an ask due Thu 09:00". */
  next?: string
  /** When the queue was last read. null: not said. */
  checkedAt: string | null
  /** list: at the start of the list it stands in for. page: in the middle of a page. */
  form?: 'list' | 'page'
}
