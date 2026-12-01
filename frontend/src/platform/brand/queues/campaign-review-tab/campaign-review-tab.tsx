'use client'
import { Stub } from '@/platform/core/feedback/stub'
import type { FilterDef, ViewDef } from '@/platform/core/lists/list-state'
import type { CampaignReviewData, CampaignReviewTabProps, CampaignSegment } from './campaign-review-tab.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function CampaignReviewTab(_props: CampaignReviewTabProps) {
  return <Stub name="CampaignReviewTab" size="page" parts={['cover', 'rules', 'four segments', 'review these', 'groups of pieces', 'expected work']} />
}
const SEGMENTS: readonly (readonly [CampaignSegment, string])[] = [['to_review', 'To review'], ['changes', 'Changes asked'], ['approved', 'Approved'], ['live', 'Live']]
/** The four segments as views of the list state. None of them is a queue: an empty one draws nothing. */
export const campaignViews = (counts: Readonly<Record<CampaignSegment, number>> | null): readonly ViewDef[] => SEGMENTS.map(([id, label]) => ({ id, label, own: false, count: counts?.[id] ?? null }))
/** Not built yet: how it is grouped, and the campaigns under it where there are any. */
export const campaignFilters = (_data: CampaignReviewData | null): readonly FilterDef[] => []
