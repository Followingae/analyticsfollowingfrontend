import type { ReactNode } from 'react'

export interface LightboxItem {
  id: string
  kind: 'picture' | 'video' | 'document'
  /** Our own store, or a five-minute address of ours. */
  src: string
  /** What it shows, and its name in the list. */
  alt: string
  poster?: string | null
}
/** Pictures, films and files looked at large, one at a time, over the page. It is open while it is mounted. Arrows go on and back, Escape closes
 *  and the focus goes back to what opened it. A picture can be made larger and moved. */
export interface LightboxProps {
  /** For a screen reader: "Screenshots of the insights". */
  label: string
  items: readonly LightboxItem[]
  /** The id of the one that is shown. */
  at: string
  onAt: (id: string) => void
  onClose: () => void
  /** Under the one that is shown: its caption, its actions. */
  foot?: (item: LightboxItem) => ReactNode
}
