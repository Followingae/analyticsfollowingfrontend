import { Stub } from '@/platform/core/feedback/stub'
import type { KeyValueProps, KeyValueSkeletonProps } from './key-value.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function KeyValue(_props: KeyValueProps) {
  return <Stub name="KeyValue" size="block" parts={['label', 'value']} />
}
export function KeyValueSkeleton(_props: KeyValueSkeletonProps) {
  return <Stub name="KeyValueSkeleton" size="block" parts={['label', 'value']} />
}
