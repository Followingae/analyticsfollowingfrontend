import { Stub } from '@/platform/core/feedback/stub'
import type { BriefInboxEntryProps, BriefInboxEntrySkeletonProps } from './brief-inbox-entry.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function BriefInboxEntry(_props: BriefInboxEntryProps) {
  return <Stub name="BriefInboxEntry" size="row-2" parts={['glyph', 'name', 'facts', 'budget', 'client', 'owner', 'due', 'state']} />
}
export function BriefInboxEntrySkeleton(_props: BriefInboxEntrySkeletonProps) {
  return <Stub name="BriefInboxEntrySkeleton" size="row-2" parts={['glyph', 'name']} />
}
