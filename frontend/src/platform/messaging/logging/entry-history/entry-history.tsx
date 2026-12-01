import { Stub } from '@/platform/core/feedback/stub'
import type { EntryHistoryProps, EntryHistorySkeletonProps, LastChangeProps } from './entry-history.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function EntryHistory(_props: EntryHistoryProps) {
  return <Stub name="EntryHistory" size="block" parts={['changes', 'diff', 'fold']} />
}
export function LastChange(_props: LastChangeProps) {
  return <Stub name="LastChange" size="text" parts={['what', 'who', 'when']} />
}
export function EntryHistorySkeleton(_props: EntryHistorySkeletonProps) {
  return <Stub name="EntryHistorySkeleton" size="block" parts={['lines']} />
}
