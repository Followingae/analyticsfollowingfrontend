'use client'
import { Stub } from '@/platform/core/feedback/stub'
import type { PeekHandle, PeekHostProps, PeekProps, PeekSkeletonProps } from './peek.types'

const NOTHING: PeekHandle = { near: () => undefined, away: () => undefined, open: () => undefined, close: () => undefined }
/** The peek of the root a component stands in. The same handle for as long as the root stands. */
export const usePeek = (): PeekHandle => NOTHING
export function PeekHost({ children }: PeekHostProps) { return <>{children}</> }
/* Not built yet: a box with its name, where it will stand, with its parts. Its wave replaces this file. */
export function Peek(_props: PeekProps) {
  return <Stub name="Peek" size="panel" parts={['mark', 'name', 'state', 'four facts', 'actions']} />
}
export function PeekSkeleton(_props: PeekSkeletonProps) {
  return <Stub name="PeekSkeleton" size="panel" parts={['mark', 'name', 'four facts']} />
}
