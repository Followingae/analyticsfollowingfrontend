import type { ReactNode } from 'react'

/** How tall the real thing will stand, so a page that is laid out with stubs does not jump when they are replaced.
 *  text: one line inside a sentence. chip: a chip, a tag, a pill. control: a button. field: an input. row: a table row. row-2: a two-line row.
 *  bar: a top bar, a save bar, a toolbar. tile: a figure with its label. block: a chart, a card. panel: a list, a form. page: a whole template. */
export type StubSize = 'text' | 'chip' | 'control' | 'field' | 'row' | 'row-2' | 'bar' | 'tile' | 'block' | 'panel' | 'page'
/** The box of a module that is not built yet: its name, where it will stand, at the height it will have, with the names of its parts.
 *  The coverage check fails when a story of a closed wave still draws it. */
export interface StubProps {
  /** The component's own name: "StatusChip". */
  name: string
  size?: StubSize
  /** The parts the real thing will have, in reading order. */
  parts?: readonly string[]
  /** What a container holds is drawn inside the box, so a page laid out with stubs shows its content. */
  children?: ReactNode
}
