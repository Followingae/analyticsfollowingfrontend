/** The way back to the list a record was opened from. Where the page before was that list, it goes back in history, so its place, its filters
 *  and what was chosen are as they were. Otherwise it goes to the address it is given. */
export interface BackLinkProps {
  /** The name of where it goes: "Proposals". */
  label: string
  href: string
  /** icon: the chevron alone, in the header of a phone. */
  form?: 'text' | 'icon'
}
