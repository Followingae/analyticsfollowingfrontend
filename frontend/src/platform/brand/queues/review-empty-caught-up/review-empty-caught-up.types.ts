/** What is known to come next: so many pieces of a campaign, on a UAE day. */
export interface NextExpected { count: number; campaign: string; on: string }
/** The line that says a client has nothing left to look at: "You're all caught up.", and what is known to come. Drawn only after a read that
 *  succeeded, in the queue and in the room after the last piece, and nowhere else. A home or a campaign with nothing waiting draws no block instead.
 *  Its words are the queue's too: caughtUp() gives them to the Index template, which draws the line itself. */
export interface ReviewEmptyCaughtUpProps {
  next: NextExpected | null
  /** When the queue was last read. null: not said. */
  checkedAt: string | null
  /** queue: where the groups would start. room: in the middle of the stage, with the way back. */
  form?: 'queue' | 'room'
  /** room: the list it was opened from. */
  back?: { label: string; href: string }
  /** room: pieces of other campaigns wait too. */
  onward?: { label: string; href: string } | null
}
