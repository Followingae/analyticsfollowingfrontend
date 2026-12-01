import { Stub } from '@/platform/core/feedback/stub'
import type { NewBriefEntryProps, NewBriefEntrySkeletonProps } from './new-brief-entry.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function NewBriefEntry(_props: NewBriefEntryProps) {
  return <Stub name="NewBriefEntry" size="block" parts={['new brief', 'continue', 'get creator quotes', 'latest briefs']} />
}
export function NewBriefEntrySkeleton(_props: NewBriefEntrySkeletonProps) {
  return <Stub name="NewBriefEntrySkeleton" size="block" parts={['button']} />
}
