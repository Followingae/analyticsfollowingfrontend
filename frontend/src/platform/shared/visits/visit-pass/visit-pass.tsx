import { Stub } from '@/platform/core/feedback/stub'
import type { VisitPassProps, VisitPassSkeletonProps } from './visit-pass.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function VisitPass(_props: VisitPassProps) {
  return <Stub name="VisitPass" size="block" parts={['face', 'handle', 'venue', 'time', 'state', 'check-in']} />
}
export function VisitPassSkeleton(_props: VisitPassSkeletonProps) {
  return <Stub name="VisitPassSkeleton" size="block" parts={['face', 'venue', 'time']} />
}
