import type { ReactNode } from 'react'
import type { MenuGroup } from '@/platform/shell/nav'

/** The menu: the mark, then the areas with their screens. What a role may not open is not in it, and a parent without a screen of its own
 *  to show is not in it either. A count is unread or waiting work; none is drawn at zero or while it is not known. As the rail every item is a
 *  square with its name in a tooltip, and a parent opens its children beside it. On a phone it is a sheet from the start edge. */
export interface SidebarProps {
  /** Built by menuOf from the screens' manifests, the viewer and the counts. */
  groups: readonly MenuGroup[]
  /** full: 248 wide. rail: 72 wide, squares. sheet: on a phone, from the start edge. One list in three shapes. */
  form: 'full' | 'rail' | 'sheet'
  /** The person folds it to the rail or opens it again. Remembered per person by whoever holds it. */
  onRail: (rail: boolean) => void
  /** Where the mark goes: the person's Today. */
  home: string
  /** Not the live platform: a chip beside the mark says so, so a decision taken on a copy is never mistaken for a real one. */
  copy?: 'Local' | 'Preview' | null
  /** The ids of the parents that are open. */
  open: readonly string[]
  onOpen: (ids: readonly string[]) => void
  /** At its foot: the account. */
  account?: ReactNode
  /** Under the account: who is on duty. */
  duty?: ReactNode
}
/** The mark alone, where no menu stands: the top bar of a phone, a room. */
export interface SidebarMarkProps { home: string; rail?: boolean; copy?: 'Local' | 'Preview' | null }
export interface SidebarSkeletonProps { rail?: boolean }
