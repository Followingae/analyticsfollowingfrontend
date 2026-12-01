import { Stub } from '@/platform/core/feedback/stub'
import type { ProposalLineupCardProps, ProposalLineupCardSkeletonProps } from './proposal-lineup-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ProposalLineupCard(_props: ProposalLineupCardProps) {
  return <Stub name="ProposalLineupCard" size="block" parts={['faces', 'bands', 'deliverables', 'totals', 'choices', 'blocks']} />
}
export function ProposalLineupCardSkeleton(_props: ProposalLineupCardSkeletonProps) {
  return <Stub name="ProposalLineupCardSkeleton" size="block" parts={['faces', 'totals']} />
}
