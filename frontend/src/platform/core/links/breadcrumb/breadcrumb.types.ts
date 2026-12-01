/** Where the page is: its area, its parent, itself, in one line. Each ancestor goes back to that place as it was left, filters and all.
 *  An ancestor the viewer may not open is plain text. Never more than three, and none on a phone, where the top bar says the page's name. */
export interface BreadcrumbProps {
  /** The ancestors, outermost first. href null: not theirs to open. */
  trail: readonly { label: string; href: string | null }[]
  /** The page that is open. null: its record is still read, and a short skeleton stands there. */
  here: string | null
  /** parent: the nearest ancestor alone, as a way back, where the bar is narrow. */
  form?: 'full' | 'parent'
}
