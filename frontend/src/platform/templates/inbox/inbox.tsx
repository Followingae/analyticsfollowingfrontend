import { Stub } from '@/platform/core/feedback/stub'
import type { InboxProps } from './inbox.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Inbox(_props: InboxProps) {
  return <Stub name="Inbox" size="page" parts={['rail', 'list', 'conversation', 'context']} />
}
