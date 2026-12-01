import type { ComponentProps } from 'react'

/** Words for a screen reader that the eye does not need: the name of a figure, the table behind a chart, "Yours:" before a dot. */
export type VisuallyHiddenProps = Omit<ComponentProps<'span'>, 'style'>
