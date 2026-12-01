/** How a creator has kept their commitments, as the server sums it up. none: never booked. Only what the creator ended counts against them:
 *  what we, a client or the system ended never does. */
export interface ReliabilitySummary {
  standing: 'good' | 'warn' | 'bad' | 'none'
  /** The one-line reason, in the server's words: "4 of 4 on time". */
  line: string | null
}
/** One dot for how reliable a creator is: good, warn or bad, and a hollow ring for somebody who was never booked. Never a number on a card.
 *  Its tooltip and its accessible name say the reason in words. null: not known, nothing is drawn. */
export interface ReliabilityDotProps {
  summary: ReliabilitySummary | null
  /** words: the dot and its line, in rows of the creator's page and in a peek. */
  form?: 'dot' | 'words'
  /** Over a photograph. */
  onPhoto?: boolean
}
