import { Stub } from '@/platform/core/feedback/stub'
import type { PanelProps, PanelSkeletonProps } from './panel.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Panel({ children }: PanelProps) {
  return <Stub name="Panel" size="panel" parts={['title', 'line', 'action', 'body', 'foot']}>{children}</Stub>
}
export function PanelSkeleton(_props: PanelSkeletonProps) {
  return <Stub name="PanelSkeleton" size="panel" parts={['title', 'lines']} />
}
