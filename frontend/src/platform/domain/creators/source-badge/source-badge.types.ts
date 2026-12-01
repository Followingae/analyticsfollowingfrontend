/** Where a creator came from: the app, a search, our own database, a chat contact, or an import. */
export type CreatorSource = 'app' | 'search' | 'database' | 'whatsapp' | 'import'
/** Where a creator came from, as one glyph in a quiet disc. With several sources the first is the disc and the tooltip lists them all, each
 *  with the day it was first seen. No source: not drawn. */
export interface SourceBadgeProps {
  /** The first is the one that is drawn. */
  sources: readonly { key: CreatorSource; since: string | null }[]
  /** disc: the glyph alone, its word as its name. label: the word after it. option: in a filter, a toggle. */
  form?: 'disc' | 'label' | 'option'
  /** md: on a tile. */
  size?: 'sm' | 'md'
  /** Over a photograph. */
  onPhoto?: boolean
  /** option: it is the filter that is on. */
  on?: boolean
  /** option: a press filters the list by this source. */
  onPick?: (key: CreatorSource) => void
}
