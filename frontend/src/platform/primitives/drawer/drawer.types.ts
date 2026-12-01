import type { ComponentProps } from 'react'
import type { Drawer } from 'vaul'

/** Holds whether it is open, and draws nothing. It is opened from outside only: the code that drags arrives when `open` is first true, so nothing
 *  inside it is drawn before that and it has no trigger of its own. The focus returns to what had it. */
export type DrawerProps = ComponentProps<typeof Drawer.Root> & { open: boolean; defaultOpen?: never }
/** Where the scrim and the panel are mounted. Always the place of the scope they are opened in, so they read its tokens. */
export type DrawerPortalProps = Omit<ComponentProps<typeof Drawer.Portal>, 'container'>
/** The scrim over the page. It follows the finger. */
export type DrawerOverlayProps = ComponentProps<typeof Drawer.Overlay>
/** The panel at the bottom edge. It is dragged down to close it. */
export type DrawerContentProps = ComponentProps<typeof Drawer.Content>
/** The bar at the top of the panel that says it can be dragged. */
export type DrawerHandleProps = ComponentProps<typeof Drawer.Handle>
/** Its name. Every panel has one: it is what a screen reader says when the panel opens. */
export type DrawerTitleProps = ComponentProps<typeof Drawer.Title>
/** One line under the name, read with it. A panel without one says `aria-describedby={undefined}` on its DrawerContent, so nothing is looked for. */
export type DrawerDescriptionProps = ComponentProps<typeof Drawer.Description>
/** Anything that closes it when pressed. Dragging is never the only way to close it. */
export type DrawerCloseProps = ComponentProps<typeof Drawer.Close>
