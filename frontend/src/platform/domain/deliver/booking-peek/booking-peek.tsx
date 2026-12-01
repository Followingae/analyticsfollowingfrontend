import { Stub } from '@/platform/core/feedback/stub'
import type { BookingPeekProps, BookingPeekSkeletonProps } from './booking-peek.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function BookingPeek(_props: BookingPeekProps) {
  return <Stub name="BookingPeek" size="panel" parts={['creator', 'campaign', 'state', 'stages', 'commitment', 'deliverables', 'visit', 'chat', 'money', 'next action']} />
}
export function BookingPeekSkeleton(_props: BookingPeekSkeletonProps) {
  return <Stub name="BookingPeekSkeleton" size="panel" parts={['creator', 'stages', 'deliverables']} />
}
