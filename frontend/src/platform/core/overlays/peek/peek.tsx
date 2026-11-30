'use client'
import type { PeekHandle, PeekHostProps, PeekProps, PeekSkeletonProps } from './peek.types'

const NOTHING: PeekHandle = { near: () => undefined, away: () => undefined, open: () => undefined, close: () => undefined }
/** The peek of the root a component stands in. The same handle for as long as the root stands. */
export const usePeek = (): PeekHandle => NOTHING
export function PeekHost({ children }: PeekHostProps) { return <>{children}</> }
export function Peek(_props: PeekProps) { return null }
export function PeekSkeleton(_props: PeekSkeletonProps) { return null }
