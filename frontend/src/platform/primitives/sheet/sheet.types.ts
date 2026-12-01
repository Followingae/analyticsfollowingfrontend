import type { ComponentProps } from 'react'
import type { Dialog } from 'radix-ui'

/** Holds whether it is open, and draws nothing. `modal={false}` leaves the page behind in reach: no scrim is drawn then. */
export type SheetProps = ComponentProps<typeof Dialog.Root>
/** What opens it, when it is not opened from outside with `open`. The focus returns here when it closes. */
export type SheetTriggerProps = ComponentProps<typeof Dialog.Trigger>
/** Where the scrim and the panel are mounted. Always the place of the scope they are opened in, so they read its tokens. */
export type SheetPortalProps = Omit<ComponentProps<typeof Dialog.Portal>, 'container'>
/** The light scrim: what is behind stays readable. */
export type SheetOverlayProps = ComponentProps<typeof Dialog.Overlay>
export type SheetContentProps = ComponentProps<typeof Dialog.Content> & {
  /** The widest it gets: sm 420 (alerts), md 560 (a message before it leaves), lg 640 (a record), wide 880. Under 48rem every size fills the window. */
  size?: 'sm' | 'md' | 'lg' | 'wide'
}
/** Its name. Every panel has one: it is what a screen reader says when the panel opens. */
export type SheetTitleProps = ComponentProps<typeof Dialog.Title>
/** One line under the name, read with it. A panel without one says `aria-describedby={undefined}` on its SheetContent, so nothing is looked for. */
export type SheetDescriptionProps = ComponentProps<typeof Dialog.Description>
/** Anything that closes it when pressed. */
export type SheetCloseProps = ComponentProps<typeof Dialog.Close>
