import type { ReactNode, Ref } from 'react'
import type { Message } from '@/platform/messaging/threads/message-row'
import type { ThreadEvent } from '@/platform/messaging/threads/system-event'

/** What stands in a stream: something that was said, or something that happened. Both carry their time, and the stream is in their order. */
export type StreamItem = { is: 'message'; message: Message } | { is: 'event'; event: ThreadEvent }
/** What whoever holds a stream can do with it: move the focus, and go to a line. */
export interface MessageListHandle { toLatest: () => void; toMessage: (id: string) => void; focused: () => Message | null }
/** The stream of a thread or a conversation, newest at the foot just over the field. Older lines come above without the page jumping. Lines of one
 *  person within five minutes stand together, days are divided in UAE time. Opened unread it lands on the marker with some of what was before in
 *  view; opened from a link it lands on that line; otherwise at the foot. While the person reads further up, new lines are counted and the list
 *  stays where it is. Arrows walk its lines, Home and End go to its ends. Long streams draw only what is near. */
export interface MessageListProps {
  /** For a screen reader: "Thread of Request 1042". */
  label: string
  /** Oldest first. */
  items: readonly StreamItem[]
  /** Draws one line. Its place among its neighbours is the list's to say. */
  row: (message: Message, place: { follows: boolean; landed: boolean; focused: boolean }) => ReactNode
  /** full: a conversation. embedded: inside a record, where it fills its container. */
  form?: 'full' | 'embedded'
  /** What stands over its beginning: who the conversation is with. Drawn only once the beginning is here. */
  head?: ReactNode
  /** Under the last line: a draft that waits, a reply that waits for approval. */
  foot?: ReactNode
  /** Older lines that are not loaded. */
  older: { state: 'more' | 'loading' | 'failed' | 'all'; onLoad: () => void }
  /** Newer lines that are not loaded, when it was opened at a line further back. */
  newer?: { state: 'more' | 'loading' | 'failed' | 'all'; onLoad: () => void } | null
  /** The first line that was unread when it was opened. */
  firstUnread: string | null
  /** The line a link pointed at. */
  at?: string | null
  /** A line was half visible for a second while the window had the focus. */
  onSeen?: (message: Message) => void
  /** A day was chosen on the day that sticks to the top. Left out: the days cannot be chosen. */
  onDay?: (day: string) => void
  /** The keys of a focused line the list does not know itself: q, e, Delete. */
  onKey?: (key: string, message: Message) => void
  handle?: Ref<MessageListHandle>
}
export interface MessageListSkeletonProps { groups?: number }
