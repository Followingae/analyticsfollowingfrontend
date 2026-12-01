/** Everything a person typed: a name, a note, a message, a title. Each paragraph takes its own direction from its first strong letter, the Arabic
 *  face and its taller line come from the tokens, and numbers, handles and times inside it stay left to right. The outer element carries the type
 *  step, an inner one the direction: never both on one element. Nothing is translated: the original words are the record. */
export interface UserTextProps {
  /** null: nothing was written, and nothing is drawn. */
  children: string | null
  /** block: a body or a quote. line: one line, cut at its own end. name: a name inside a sentence of ours. */
  form?: 'block' | 'line' | 'name'
  step?: 'display' | 'title' | 'heading' | 'body' | 'reading' | 'small' | 'label' | 'caption'
  /** block: lines before it is cut. */
  clamp?: 1 | 2 | 3 | 4
  /** The element of the outer box. A heading keeps its place in the outline. */
  as?: 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3'
}
