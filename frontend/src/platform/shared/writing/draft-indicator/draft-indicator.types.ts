/** That what is being written is kept. caption: "Draft saved" for a moment after a pause in typing, then gone. glyph: a pencil in a row of a rail,
 *  in place of its count. restore: one line at the head of a form that was opened with a draft waiting, with a way to drop it.
 *  Drafts are the server's, so one that was begun on a phone is finished at a desk. No draft: not drawn. */
export interface DraftIndicatorProps {
  form?: 'caption' | 'glyph' | 'restore'
  /** null: there is no draft. conflict: it was changed on two devices, the newer one stands and the older one can be taken back. */
  state: 'saving' | 'saved' | 'conflict' | null
  /** When it was last kept. */
  at?: string | null
  /** restore: drops the draft. */
  onDiscard?: () => void
  /** conflict: takes the older one back. */
  onUndo?: () => void
}
