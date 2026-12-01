import type { ReactNode } from 'react'

/** What is inside can be made larger and moved: pinch, wheel, arrow keys, and a button that puts it back. */
export interface ZoomPanProps {
  /** What is looked at, for a screen reader: "Screenshot 2 of 4". */
  label: string
  /** How far it grows: 4 is four times. */
  max?: number
  children: ReactNode
}
