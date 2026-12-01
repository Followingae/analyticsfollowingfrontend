import { Stub } from '@/platform/core/feedback/stub'
import type { RecordHeaderProps, RecordHeaderSkeletonProps } from './record-header.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function RecordHeader<S extends string>(_props: RecordHeaderProps<S>) {
  return <Stub name="RecordHeader" size="block" parts={['back', 'mark', 'name', 'state', 'facts', 'next action', 'secondary', 'more']} />
}
export function RecordHeaderSkeleton(_props: RecordHeaderSkeletonProps) {
  return <Stub name="RecordHeaderSkeleton" size="block" parts={['mark', 'name', 'facts']} />
}
