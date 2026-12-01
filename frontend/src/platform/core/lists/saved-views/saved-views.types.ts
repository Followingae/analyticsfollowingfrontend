import type { ListState } from '@/platform/core/lists/list-state'

/** The views of a list as tabs: the team's first, then the person's own, each with its count as a fact. The view that is open and changed
 *  offers to be saved. A view that is a page of its own goes there. On a phone it is a select. Its menu: save, save as new, rename, copy link,
 *  make mine the default, share with the team, delete. Saved views are the server's: where it keeps none, the last choice stays in this browser. */
export interface SavedViewsProps {
  /** For a screen reader: "Views of creators". */
  label: string
  /** The screen's one list state: its views, the one that is open, whether it was changed, and the action that saves it. */
  state: ListState
}
