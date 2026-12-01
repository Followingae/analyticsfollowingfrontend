/** The (i) beside a label, a figure or a heading. What it says, three sentences at most, and its Guide section come from ports.why(key),
 *  so one "why" reads the same everywhere. A key nobody wrote draws nothing. */
export interface InfoDotProps {
  /** A key of ports.why. */
  why: string
  /** What it explains, for its accessible name: "Margin". */
  of: string
}
