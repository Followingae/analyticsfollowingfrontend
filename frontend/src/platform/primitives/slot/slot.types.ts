import type { HTMLAttributes, ReactNode, Ref } from 'react'

/** Draws no element of its own: its props, its handlers, its classes and its ref go to its one child, which must be an element. */
export interface SlotProps extends HTMLAttributes<HTMLElement> { children?: ReactNode; ref?: Ref<HTMLElement> }
