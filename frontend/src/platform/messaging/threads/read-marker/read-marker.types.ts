/** How far a person has read. id: the newest line that counts as read. */
export interface ReadPlace { id: string; at: string }
export interface ReadMarkerOptions {
  /** Where it is kept, one per conversation and thread. A change of it starts again. */
  of: string
  /** Where the person was when it was opened. */
  from: ReadPlace | null
  /** Takes what was read: at most every two seconds, and once when the page is left. */
  write: (place: ReadPlace) => void
  /** Whole things instead of lines, an entry: it counts as seen once it has been open for a second. */
  whole?: boolean
}
export interface ReadMarker {
  /** A line came half into view, or left it. The mark moves only after it was there for one second in a window that has the focus. */
  look: (id: string, at: string, visible: boolean) => void
  /** Everything up to the newest is read: the foot was reached, or the person wrote. */
  all: (newest: ReadPlace) => void
  /** Everything from this line on is unread again. */
  unread: (before: ReadPlace | null) => void
  /** Where the mark stood when it was opened: the place of the "New" line. It does not move while the person is here. */
  opened: ReadPlace | null
}
/** The rule behind every unread count: a line is read when it was at least half visible for one second in a window that has the focus, an entry when it
 *  was open for a second. Opening and closing at once reads nothing. It has no look of its own. It moves forward only, except by "Mark unread". */
export type UseReadMarker = (o: ReadMarkerOptions) => ReadMarker
/** One step of the rule, without a clock of its own: what is in view since when, whether the window has the focus, and where that leaves the mark. */
export interface MarkState { place: ReadPlace | null; inView: Readonly<Record<string, { at: string; since: number }>>; focused: boolean }
export type StepMark = (state: MarkState, event: { is: 'look'; id: string; at: string; visible: boolean } | { is: 'focus'; on: boolean } | { is: 'tick' }, now: number) => MarkState
