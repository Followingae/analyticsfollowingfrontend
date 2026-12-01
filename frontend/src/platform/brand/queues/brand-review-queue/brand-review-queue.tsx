'use client'
import { Stub } from '@/platform/core/feedback/stub'
import type { FilterDef, ViewDef } from '@/platform/core/lists/list-state'
import type { BrandReviewQueueProps, QueueView, ReviewSummary } from './brand-review-queue.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function BrandReviewQueue(_props: BrandReviewQueueProps) {
  return <Stub name="BrandReviewQueue" size="page" parts={['figures', 'soonest', 'filters', 'groups by due day', 'cards', 'approve several']} />
}
const VIEW_WORDS: readonly (readonly [QueueView, string])[] = [['to_review', 'To review'], ['changes', 'Changes asked'], ['approved', 'Approved']]
/** The three views, for the list state of the screen. Only To review may say that it is clear. */
export const queueViews = (): readonly ViewDef[] => VIEW_WORDS.map(([id, label]) => ({ id, label, own: false, ...(id === 'to_review' ? { queue: true as const } : {}) }))
/** Not built yet: the filters come from the summary, each only where it has two choices or more. */
export const queueFilters = (_summary: ReviewSummary | null): readonly FilterDef[] => []
