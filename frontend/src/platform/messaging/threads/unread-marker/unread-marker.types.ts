/** The first line that was unread when the stream was opened: a hairline across the column with a small pill, "New". It stays while the person is there,
 *  and fades when they leave or write. It is the one unread mark of the stream. */
export interface UnreadMarkerProps {
  /** leaving: it fades and is gone. */
  state?: 'shown' | 'leaving'
}
