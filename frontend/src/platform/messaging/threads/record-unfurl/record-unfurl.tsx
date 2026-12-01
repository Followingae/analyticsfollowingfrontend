import { Stub } from '@/platform/core/feedback/stub'
import type { RecordUnfurlProps, RecordUnfurlSkeletonProps } from './record-unfurl.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function RecordUnfurl(_props: RecordUnfurlProps) {
  return <Stub name="RecordUnfurl" size="block" parts={['face', 'name', 'state', 'facts']} />
}
export function RecordUnfurlSkeleton(_props: RecordUnfurlSkeletonProps) {
  return <Stub name="RecordUnfurlSkeleton" size="block" parts={['face', 'name']} />
}
