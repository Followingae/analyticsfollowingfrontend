/** What is true of a person on top of their stage. Each is set by one action and by nothing else. */
export type CreatorFlag = 'on_app' | 'whatsapp' | 'scout_contacted' | 'model' | 'managed' | 'offline' | 'paused'
/** A creator's flags as pairs of glyph and word, or as glyphs alone in a row, each with its word as a tooltip. Paused is the only one with a
 *  tone. None set: not drawn. */
export interface CreatorFlagsProps {
  flags: readonly CreatorFlag[]
  form?: 'words' | 'glyphs'
  /** Given: a flag is a toggle that filters the list it stands on. */
  onPick?: (flag: CreatorFlag) => void
}
