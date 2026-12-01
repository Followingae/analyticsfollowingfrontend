import { Stub } from '@/platform/core/feedback/stub'
import type { CampaignHeaderProps, CampaignHeaderSkeletonProps } from './campaign-header.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function CampaignHeader(_props: CampaignHeaderProps) {
  return <Stub name="CampaignHeader" size="panel" parts={['tile', 'name', 'client', 'dates', 'chip', 'owners', 'counts', 'actions']} />
}
export function CampaignHeaderSkeleton(_props: CampaignHeaderSkeletonProps) {
  return <Stub name="CampaignHeaderSkeleton" size="panel" parts={['tile', 'name', 'counts']} />
}
