import { Stub } from '@/platform/core/feedback/stub'
import type { AudienceSummaryProps, AudienceSummarySkeletonProps } from './audience-summary.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function AudienceSummary(_props: AudienceSummaryProps) {
  return <Stub name="AudienceSummary" size="block" parts={['countries', 'languages', 'followers', 'source']} />
}
export function AudienceSummarySkeleton(_props: AudienceSummarySkeletonProps) {
  return <Stub name="AudienceSummarySkeleton" size="block" parts={['columns']} />
}
