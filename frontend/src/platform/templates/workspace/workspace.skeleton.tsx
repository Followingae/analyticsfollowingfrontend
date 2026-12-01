import { Stub } from '@/platform/core/feedback/stub'
import type { WorkspaceSkeletonProps } from './workspace.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function WorkspaceSkeleton(_props: WorkspaceSkeletonProps) {
  return <Stub name="WorkspaceSkeleton" size="page" parts={['head', 'picker', 'canvas', 'totals']} />
}
