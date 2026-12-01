/** Where a change is asked for: a moment of a video, a frame of a story, with a moment inside it where that frame is a video, or a numbered point
 *  on a picture, as fractions of its width and height. media: which picture or frame of the piece, where there are several. */
export type PinAnchor =
  | { on: 'time'; seconds: number }
  | { on: 'frame'; frame: number; seconds: number | null }
  | { on: 'point'; x: number; y: number; media: string | null }
/** One thing to change, fixed to where it is. draft: not sent yet, and it can be taken out. sent: it went with the note. resolved: the next
 *  version answers it, which the team marks. */
export interface Pin {
  id: string
  /** Its number among the pins of one note: "Point 2". */
  index: number
  anchor: PinAnchor
  /** Its own short note. */
  note: string
  /** The version it was made on. */
  version: number
  state: 'draft' | 'sent' | 'resolved'
}
/** A change pin. chip: the moment, "Point 2" or "Frame 3, 0:04", and the first line of its note. marker: the dot alone, on a scrub bar.
 *  dot: a numbered disc on a picture. A press takes the player to where it points. */
export interface TimecodePinProps {
  pin: Pin
  form?: 'chip' | 'marker' | 'dot'
  /** Given: a press seeks the player, or both players of a comparison. */
  onSeek?: (anchor: PinAnchor) => void
  /** A draft pin: takes it out. */
  onRemove?: () => void
}
