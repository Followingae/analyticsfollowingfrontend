/** full: from edge to edge. inset: starts where the row's text starts, so it never cuts under a face. vertical: inside a toolbar. */
export interface DividerProps {
  form?: 'full' | 'inset' | 'vertical'
  /** A word on the rule: "Earlier". With one it is a separator with a name, without one it is decoration. */
  label?: string
}
