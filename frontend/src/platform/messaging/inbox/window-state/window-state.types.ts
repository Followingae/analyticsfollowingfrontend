/** The 24 hours in which a creator may be written to freely on one of our numbers. until: when they end. known false: nobody can say, and only a
 *  template goes. last_in: when they last wrote. */
export interface ReplyWindow { line: 'app' | 'marketing'; until: string | null; open: boolean; known: boolean; last_in: string | null }
/** How long a creator may still be written to: a ring of what is left and "Open 18h", "Closes 15:40" in its last two hours, "Templates only" when it is
 *  over. Its tooltip says the rule and the three times in UAE time. line: over the field when it is over, with the way to a template. It ticks once
 *  a minute, and it comes back when the creator writes. No window: not drawn. */
export interface WindowStateProps {
  /** Of the number an answer goes on first, then of the others. */
  windows: readonly ReplyWindow[]
  form?: 'chip' | 'line'
  /** line: opens the templates. Left out, or none is approved: no button. */
  onTemplate?: () => void
  /** line: no template is approved, so nothing can be sent until the creator writes. */
  none?: boolean
}
