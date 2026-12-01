import type { Scope } from '@/platform/lib/keys.pure'

/** "?": the keys, read from the same registry the handlers use, so the list cannot drift from what the keys do. The keys of the screen that is open
 *  stand first. A key to a place the role may not open is not in it. Not offered on a phone. Single keys can be switched off from here. */
export interface KeyboardHelpProps {
  open: boolean
  onClose: () => void
  /** The scope of what is open, listed first. */
  first?: Scope
  /** Single keys are on. */
  singleKeys: boolean
  onSingleKeys: (on: boolean) => void
}
