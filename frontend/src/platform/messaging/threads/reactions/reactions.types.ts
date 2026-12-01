/** The eight signs, in their order. Each is a glyph of the closed list with a name, never a picture of a face from a font. */
export const REACTIONS = ['thumbsUp', 'heart', 'check', 'eye', 'star', 'flame', 'smile', 'hand'] as const
export type ReactionGlyph = (typeof REACTIONS)[number]
/** What each sign is called. */
export const REACTION_WORDS: Readonly<Record<ReactionGlyph, string>> = { thumbsUp: 'Agreed', heart: 'Love it', check: 'Done', eye: 'Looking', star: 'Great', flame: 'Hot', smile: 'Smile', hand: 'Raised hand' }
/** One sign under a line. who: the names or roles of who gave it, for its tooltip. */
export interface Reaction { glyph: ReactionGlyph; n: number; mine: boolean; who: readonly string[] }
/** The signs under a line, each with its count. One's own has an edge and heavier digits. A press takes it back or joins it. They tell nobody.
 *  What a creator sent on WhatsApp is not one of these: it is their own text and is shown as it came. None and none to add: not drawn. */
export interface ReactionsProps {
  reactions: readonly Reaction[]
  /** Left out: they are read only. */
  onReact?: (glyph: ReactionGlyph, on: boolean) => void
  /** The way to add one is there. */
  add?: boolean
  /** A creator's own sign, as it was received. */
  received?: string | null
}
/** The eight signs to choose from, in a small surface at the opener. */
export interface ReactionPickerProps { /** The person's most used first. */ recent?: readonly ReactionGlyph[]; onChoose: (glyph: ReactionGlyph) => void }
