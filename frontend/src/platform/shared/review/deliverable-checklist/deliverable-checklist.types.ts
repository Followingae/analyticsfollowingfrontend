import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { Post } from '@/platform/shared/creators/post-tile'

/** One thing a creator delivers on a booking, and how far it is. */
export interface DeliverableLine extends Allowed {
  id: string
  /** "Reel 1 of 1". */
  label: string
  /** A value of the review_item map. */
  state: string | null
  /** Since when it is in this state. */
  since: string | null
  due: string | null
  /** The promised time has passed. */
  late: boolean
  /** It was given more time, once: until when. */
  extendedTo: string | null
  /** What the client asked to change, in their words. */
  note: string | null
  /** What proves it: the content, the live post's address, the screenshot of its insights from our own store. */
  proof: { content: Post | null; href: string | null; insights: string | null }
}
/** What a booking delivers, one line each: a circle that fills as the piece moves, its label, the state's word from the map, when it is due,
 *  and at its end whatever proves it. As a summary it is "2 of 4 posted" and four small circles. Nothing to deliver: not drawn. */
export interface DeliverableChecklistProps {
  /** For a screen reader: "Deliverables of Sara Haddad". */
  label: string
  lines: readonly DeliverableLine[]
  form?: 'list' | 'summary'
  /** Given: a line opens its piece. */
  onOpen?: (id: string) => void
  /** The menu of a line, for whoever may add a file or a link to it. */
  menu?: (line: DeliverableLine) => ReactNode
}
export interface DeliverableChecklistSkeletonProps { form?: DeliverableChecklistProps['form']; lines?: number }
