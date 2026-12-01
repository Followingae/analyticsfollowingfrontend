import type { ComponentProps } from 'react'

/** Something that opens what is under it. It holds its own open state unless open is given. */
export interface CollapsibleProps extends Omit<ComponentProps<'div'>, 'style'> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** It cannot be opened or closed now. The trigger is a disabled button. */
  disabled?: boolean
}
/** The button that opens and closes. It says whether it is open and what it opens; its words are its children. */
export type CollapsibleTriggerProps = Omit<ComponentProps<'button'>, 'style'>
/** What opens. Not in the page while closed, unless forceMount keeps it there for a search of the page. */
export interface CollapsibleContentProps extends Omit<ComponentProps<'div'>, 'style'> { forceMount?: true }
