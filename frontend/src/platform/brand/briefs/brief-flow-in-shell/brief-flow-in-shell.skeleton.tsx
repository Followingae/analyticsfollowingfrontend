'use client'
import { Stub } from '@/platform/core/feedback/stub'
import type { BriefFlowInShellSkeletonProps } from './brief-flow-in-shell.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function BriefFlowInShellSkeleton(_props: BriefFlowInShellSkeletonProps) {
  return <Stub name="BriefFlowInShellSkeleton" size="page" parts={['bar', 'question', 'foot']} />
}
