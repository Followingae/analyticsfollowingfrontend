import { Stub } from '@/platform/core/feedback/stub'
import type { ReliabilityPanelProps, ReliabilityPanelSkeletonProps } from './reliability-panel.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ReliabilityPanel(_props: ReliabilityPanelProps) {
  return <Stub name="ReliabilityPanel" size="panel" parts={['pause', 'track record', 'figures', 'commitments']} />
}
export function ReliabilityPanelSkeleton(_props: ReliabilityPanelSkeletonProps) {
  return <Stub name="ReliabilityPanelSkeleton" size="panel" parts={['track record']} />
}
