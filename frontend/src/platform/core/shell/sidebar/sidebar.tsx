import { Stub } from '@/platform/core/feedback/stub'
import type { SidebarMarkProps, SidebarProps, SidebarSkeletonProps } from './sidebar.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Sidebar(_props: SidebarProps) {
  return <Stub name="Sidebar" size="page" parts={['mark', 'areas', 'items', 'counts', 'account']} />
}
export function SidebarMark(_props: SidebarMarkProps) {
  return <Stub name="SidebarMark" size="control" parts={['mark', 'copy']} />
}
export function SidebarSkeleton(_props: SidebarSkeletonProps) {
  return <Stub name="SidebarSkeleton" size="page" parts={['mark', 'nine rows']} />
}
