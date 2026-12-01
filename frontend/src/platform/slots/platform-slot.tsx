'use client'
import { Component, lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import type { AreaKey } from '@/platform/switches/areas'
import { useArea } from '@/platform/switches/on'

/** What a part gets. fallback: today's own element, drawn until the part has something, when it has nothing, and when it breaks. className: the place that element has in the page's grid. data: the ids the page knows. */
export interface SlotProps { fallback: ReactNode; className: string | undefined; data: Readonly<Record<string, string | number | null | undefined>> }
/** One added line in one of today's files draws one of these. Off: the size of this function, and no request. A part is a chunk of its own, so nothing of it is in the page's. */
const SLOTS = {
  'sidebar.review': ['review', lazy(() => import('./parts/sidebar-review'))],
  'sidebar.briefs': ['briefs', lazy(() => import('./parts/sidebar-briefs'))],
  'home.review': ['review', lazy(() => import('./parts/home-review'))],
  'home.briefs': ['briefs', lazy(() => import('./parts/home-briefs'))],
  'merchant.review': ['review', lazy(() => import('./parts/merchant-review'))],
  'merchant.content': ['review', lazy(() => import('./parts/merchant-content'))],
  'fa.review': ['review', lazy(() => import('./parts/fa-review'))],
  'fa.piece': ['review', lazy(() => import('./parts/fa-piece'))],
  'ugc.video': ['review', lazy(() => import('./parts/ugc-video'))],
  'campaigns.new-brief': ['briefs', lazy(() => import('./parts/new-brief'))],
  'merchant.visit-line': ['visits', lazy(() => import('./parts/merchant-visit-line'))],
  'merchant.visits': ['visits', lazy(() => import('./parts/merchant-visits'))],
  'merchant.venue': ['visits', lazy(() => import('./parts/merchant-venue'))],
} as const satisfies Record<string, readonly [AreaKey, ComponentType<SlotProps>]>
class Quiet extends Component<{ children: ReactNode; fallback: ReactNode }, { broken: boolean }> {
  override state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  override render() { return this.state.broken ? this.props.fallback : this.props.children }
}
export function PlatformSlot({ name, fallback = null, className, data = {} }: { name: keyof typeof SLOTS; fallback?: ReactNode; className?: string; data?: SlotProps['data'] }) {
  const [area, Part] = SLOTS[name], on = useArea(area)
  // The first paint is always off, so the page's own element is there before the part is, and stays until it answers.
  return on ? <Quiet fallback={fallback}><Suspense fallback={fallback}><Part fallback={fallback} className={className} data={data} /></Suspense></Quiet> : <>{fallback}</>
}
