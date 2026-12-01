import type { ReactNode } from 'react'

/** The conversation's own pane: its head, what there is to say about the connection, the stream, what waits for approval and what an agent drafted, and
 *  the field pinned to the foot. The three panes themselves, their widths and the way between them on a phone are the Inbox template's.
 *  Nothing is open: the pane says so in one line. While it is read the head and three groups of lines stand in its shape, never a spinner. */
export interface InboxLayoutProps {
  /** For a screen reader: "Conversation with Sara Haddad". */
  label: string
  header: ReactNode
  /** The offline band, under the head. */
  banner?: ReactNode
  /** Why what is shown may be older: "Showing 14:05. Try again". */
  stale?: ReactNode
  stream: ReactNode
  /** Drafts of an agent, over the field. */
  drafts?: ReactNode
  /** The field, the template picker, or the sentence that says why nothing can be written. */
  field: ReactNode
  /** In a sheet the pane is as wide as the sheet. */
  form?: 'pane' | 'sheet'
}
export interface InboxLayoutSkeletonProps { header?: ReactNode; form?: InboxLayoutProps['form'] }
