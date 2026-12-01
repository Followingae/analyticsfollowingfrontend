/** A pill over the field while the stream is read further up: "3 new", or "Latest" when nothing is. A press, or End, goes to the foot and everything
 *  there is read. At the foot: not drawn. */
export interface JumpToLatestProps {
  /** null: the person is at the foot. 0: nothing is new. */
  count: number | null
  onJump: () => void
}
