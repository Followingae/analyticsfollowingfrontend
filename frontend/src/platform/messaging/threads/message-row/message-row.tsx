import { Stub } from '@/platform/core/feedback/stub'
import type { MessageRowProps, MessageRowSkeletonProps } from './message-row.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function MessageRow(_props: MessageRowProps) {
  return <Stub name="MessageRow" size="row-2" parts={['mark', 'name', 'time', 'body', 'files', 'reactions', 'entry']} />
}
export function MessageRowSkeleton(_props: MessageRowSkeletonProps) {
  return <Stub name="MessageRowSkeleton" size="row-2" parts={['mark', 'body']} />
}
