import { Stub } from '@/platform/core/feedback/stub'
import type { LogAdoptionStripProps, LogAdoptionStripSkeletonProps } from './log-adoption-strip.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LogAdoptionStrip(_props: LogAdoptionStripProps) {
  return <Stub name="LogAdoptionStrip" size="panel" parts={['client', 'weeks', 'this week', 'last week']} />
}
export function LogAdoptionStripSkeleton(_props: LogAdoptionStripSkeletonProps) {
  return <Stub name="LogAdoptionStripSkeleton" size="panel" parts={['clients']} />
}
