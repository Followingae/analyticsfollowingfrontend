/** One calm line where a person's own filters or search brought a list to nothing: "No creators match these filters." and a way back.
 *  Never on a list that is empty without a filter. */
export interface NoMatchesProps {
  noun: { one: string; many: string }
  /** What was typed, where a search and no filter emptied it: "Nothing called sara". */
  q?: string | null
  /** Back to the filters of the view. */
  onClear: () => void
}
