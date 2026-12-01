/** The day between two days of a stream, cut at midnight in the UAE: "Today", "Yesterday", "Sunday", "Sunday 23 November", the year only when it is
 *  another. sticky: the day in view, held at the top while the stream is read. */
export interface DayDividerProps {
  /** A UAE calendar day. */
  day: string
  form?: 'inline' | 'sticky'
  /** sticky, given: a press opens a small calendar to go to a day. */
  onDay?: (day: string) => void
}
