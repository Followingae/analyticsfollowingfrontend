import { Stub } from '@/platform/core/feedback/stub'
import type { PayoutRunCardProps, PayoutRunCardSkeletonProps } from './payout-run-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function PayoutRunCard(_props: PayoutRunCardProps) {
  return <Stub name="PayoutRunCard" size="block" parts={['name', 'state', 'total', 'lines', 'steps', 'blocked']} />
}
export function PayoutRunCardSkeleton(_props: PayoutRunCardSkeletonProps) {
  return <Stub name="PayoutRunCardSkeleton" size="block" parts={['name', 'total', 'steps']} />
}
