import type { ComponentProps, ReactNode } from 'react'
import type { IconKey } from '@/platform/icons/map'
interface Look extends Omit<ComponentProps<'button'>, 'disabled' | 'children' | 'className' | 'style'> {
  kind?: 'primary' | 'secondary' | 'ghost' | 'destructive' | 'on-dark'
  size?: 'sm' | 'md' | 'lg'
  /** Drawn in the tooltip. The binding itself is declared with useKeys. */
  keys?: string
  /** The pressed label while it runs: locks the width, a 14px spinner replaces the glyph, a second press is ignored. */
  working?: string | false
  /** Why it cannot be pressed now. aria-disabled, so it keeps focus and the reason is read. Never `disabled`. */
  blocked?: string | null
  /** A link that looks like a button: it is AppLink, so a new tab and a middle click work. */
  href?: string
}
/** Either a label with or without a glyph, or a glyph alone whose name is its accessible name and its tooltip. */
export type ButtonProps = Look & ({ iconOnly: string; icon: IconKey; children?: never } | { iconOnly?: never; icon?: IconKey; children: ReactNode })
