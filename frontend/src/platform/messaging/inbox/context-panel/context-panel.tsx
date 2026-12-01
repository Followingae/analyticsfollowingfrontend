import { Stub } from '@/platform/core/feedback/stub'
import type { ContextPanelProps, ContextPanelSkeletonProps, ContextPhotoProps } from './context-panel.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ContextPanel(_props: ContextPanelProps) {
  return <Stub name="ContextPanel" size="panel" parts={['name', 'open record', 'photo', 'booking', 'visit', 'pieces', 'entries', 'files']} />
}
export function ContextPhoto(_props: ContextPhotoProps) {
  return <Stub name="ContextPhoto" size="panel" parts={['photo', 'followers', 'band']} />
}
export function ContextPanelSkeleton(_props: ContextPanelSkeletonProps) {
  return <Stub name="ContextPanelSkeleton" size="panel" parts={['photo', 'cards']} />
}
