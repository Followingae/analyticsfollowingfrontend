import type { ComponentProps } from 'react'

/** The name of one control. htmlFor is the id of that control, or the control stands inside it. A press on it presses the control, and a double press selects no text. */
export type LabelProps = ComponentProps<'label'>
