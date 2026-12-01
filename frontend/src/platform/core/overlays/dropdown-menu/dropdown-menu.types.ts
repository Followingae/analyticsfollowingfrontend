import type { ReactElement, ReactNode } from 'react'
import type { IconKey } from '@/platform/icons/map'

interface Line { id: string; label: string; icon?: IconKey }
/** One line of a menu. An action a role may never take is not in the list. One that cannot be pressed now is, with its reason. */
export type MenuEntry =
  | (Line & { kind?: 'item'; /** The hint at its end. The binding is the scope's. */ keys?: string; blocked?: string | null; /** Removes or ends something: drawn last, in the bad tone. */ danger?: boolean;
      /** The pressed label of an item that acts in place. */ working?: string | false; onPress: () => void })
  /** Goes somewhere: a real link, so a new tab and a middle click work. */
  | (Line & { kind: 'link'; href: string })
  | (Line & { kind: 'check'; checked: boolean; onChange: (checked: boolean) => void })
  | (Line & { kind: 'choice'; value: string; options: readonly { value: string; label: string }[]; onChange: (value: string) => void })
  | (Line & { kind: 'more'; entries: readonly MenuEntry[] })
  | { kind: 'heading'; id: string; label: string }
  | { kind: 'rule'; id: string }
/** A list of things to do, opened by one control. Arrows, typing ahead, Right opens what is under a line. An entry that asks first closes the menu
 *  before it asks. Under 48rem it is a sheet from the bottom with taller lines. */
export interface DropdownMenuProps {
  /** The one control that opens it. */
  trigger: ReactElement
  /** Its accessible name: "More actions for Summer Launch". */
  label: string
  entries: readonly MenuEntry[]
  /** Over the entries: who or what it is about. */
  head?: ReactNode
  side?: 'top' | 'bottom' | 'start' | 'end'
  align?: 'start' | 'center' | 'end'
}
