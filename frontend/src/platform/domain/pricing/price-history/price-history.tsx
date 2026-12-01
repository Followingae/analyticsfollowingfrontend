import { Stub } from '@/platform/core/feedback/stub'
import type { PriceHistoryProps, PriceHistorySkeletonProps } from './price-history.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function PriceHistory(_props: PriceHistoryProps) {
  return <Stub name="PriceHistory" size="panel" parts={['date', 'who', 'change', 'source']} />
}
export function PriceHistorySkeleton(_props: PriceHistorySkeletonProps) {
  return <Stub name="PriceHistorySkeleton" size="panel" parts={['lines']} />
}
