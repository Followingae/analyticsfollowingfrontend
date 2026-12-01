import { Stub } from '@/platform/core/feedback/stub'
import type { EmailMessageProps, EmailMessageSkeletonProps, EmailRowProps } from './email-message.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function EmailMessage(_props: EmailMessageProps) {
  return <Stub name="EmailMessage" size="panel" parts={['subject', 'from', 'to', 'body', 'folded', 'files', 'reply', 'log this']} />
}
export function EmailRow(_props: EmailRowProps) {
  return <Stub name="EmailRow" size="row-2" parts={['direction', 'subject', 'first line', 'time']} />
}
export function EmailMessageSkeleton(_props: EmailMessageSkeletonProps) {
  return <Stub name="EmailMessageSkeleton" size="panel" parts={['subject', 'body']} />
}
