'use client'
import { Stub } from '@/platform/core/feedback/stub'
import type { QuickBriefProps, QuickBriefSkeletonProps } from './quick-brief.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function QuickBrief(_props: QuickBriefProps) {
  return <Stub name="QuickBrief" size="panel" parts={['question', 'sub line', 'tiles or presets or field', 'add more detail']} />
}
export function QuickBriefSkeleton(_props: QuickBriefSkeletonProps) {
  return <Stub name="QuickBriefSkeleton" size="panel" parts={['question', 'tiles']} />
}
