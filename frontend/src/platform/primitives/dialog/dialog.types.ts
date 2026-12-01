import type { ComponentProps } from 'react'
import type { Dialog } from 'radix-ui'

/** Holds whether it is open, and draws nothing. Without `modal={false}` the page behind cannot be reached while it is. */
export type DialogProps = ComponentProps<typeof Dialog.Root>
/** What opens it, when it is not opened from outside with `open`. The focus returns here when it closes. */
export type DialogTriggerProps = ComponentProps<typeof Dialog.Trigger>
/** Where the scrim and the panel are mounted. Always the place of the scope they are opened in, so they read its tokens. */
export type DialogPortalProps = Omit<ComponentProps<typeof Dialog.Portal>, 'container'>
/** The scrim over the page. */
export type DialogOverlayProps = ComponentProps<typeof Dialog.Overlay>
export type DialogContentProps = ComponentProps<typeof Dialog.Content> & {
  /** The widest it gets: sm 400, md 520, quick 640, lg 720. Under 48rem every size is a sheet at the bottom edge, as wide as the window. */
  size?: 'sm' | 'md' | 'quick' | 'lg'
}
/** Its name. Every panel has one: it is what a screen reader says when the panel opens. */
export type DialogTitleProps = ComponentProps<typeof Dialog.Title>
/** One line under the name, read with it. A panel without one says `aria-describedby={undefined}` on its DialogContent, so nothing is looked for. */
export type DialogDescriptionProps = ComponentProps<typeof Dialog.Description>
/** Anything that closes it when pressed. */
export type DialogCloseProps = ComponentProps<typeof Dialog.Close>
