/** The bar of a page form: rises when something was changed, says how many changes and how many fields need attention, saves with Ctrl+S.
 *  Save is never switched off by guesswork: with errors a press goes to the first of them. Clean: not drawn. */
export interface SaveBarProps {
  /** Fields that were changed. 0: not drawn, unless it has just saved. */
  dirty: number
  /** Fields that are wrong. */
  errors: number
  /** saving: the pressed label, a second press does nothing. saved: it has just saved, says so for a moment, then sinks. */
  state: 'idle' | 'saving' | 'saved'
  onSave: () => void
  onDiscard: () => void
  /** floating: over the page. docked: the foot of a sheet. */
  form?: 'floating' | 'docked'
  /** Instead of "Save changes": "Create campaign". */
  label?: string
}
