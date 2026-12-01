/** The search of a list, a picker or a sheet. Its label names the thing and is its placeholder too: "Search creators". Escape clears, a second Escape
 *  leaves. While the server looks, a line runs along its foot. Never a spinner. */
export interface SearchFieldProps {
  value: string
  /** Every key: the caller defers its list and holds back the server by itself. */
  onChange: (value: string) => void
  label: string
  /** md: on a page. sm: inside a popover. */
  size?: 'md' | 'sm'
  /** fixed: 280. full: as wide as its place. */
  width?: 'fixed' | 'full'
  /** What it searches inside: "in Brand Co". */
  scope?: string | null
  searching?: boolean
  /** How many were found, read out when it settles. null: nothing to say. */
  found?: number | null
  /** The page's own search: "/" comes to it. */
  page?: boolean
}
/** What stands in the top bar in its place and opens the command bar. */
export interface SearchTriggerProps { label: string; keys: string; onOpen: () => void }
