export interface KbdProps {
  /** As useKeys names them: "Ctrl+k", "Shift+x", "?", or two letters one after the other: "g t". Ctrl reads Cmd on a Mac. */
  keys: string
  /** on-dark: inside a tooltip or the bulk bar. */
  kind?: 'default' | 'on-dark'
}
