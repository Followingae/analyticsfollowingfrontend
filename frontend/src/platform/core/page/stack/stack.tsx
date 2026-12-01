import { Stub } from '@/platform/core/feedback/stub'
import type { ClusterProps, RowProps, StackProps } from './stack.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Stack({ children }: StackProps) {
  return <Stub name="Stack" size="block" parts={['children']}>{children}</Stub>
}
export function Row({ children }: RowProps) {
  return <Stub name="Row" size="row" parts={['children']}>{children}</Stub>
}
export function Cluster({ children }: ClusterProps) {
  return <Stub name="Cluster" size="row" parts={['children']}>{children}</Stub>
}
