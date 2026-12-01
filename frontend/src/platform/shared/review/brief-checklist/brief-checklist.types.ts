/** One point the campaign's brief asked of this deliverable. ticked: the reader's own tick, kept for their team. checked: the team's checker
 *  has confirmed it, which a client reads and cannot change. */
export interface BriefPoint { id: string; text: string; ticked: boolean; checked: boolean }
/** The points the brief asked of a piece, one a line, each with a box. A tick is an aid to whoever looks, kept for their team, and never decides
 *  anything by itself. Points the team has checked say so and are read only for a client. No points for this deliverable: not drawn. */
export interface BriefChecklistProps {
  points: readonly BriefPoint[]
  /** brand: the client's own ticks. team: the checker's ticks. */
  form?: 'brand' | 'team'
  /** Left out: it is read only. */
  onTick?: (id: string, on: boolean) => void
}
