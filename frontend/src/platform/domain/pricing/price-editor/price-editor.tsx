import { Stub } from '@/platform/core/feedback/stub'
import type { PriceEditorProps, PriceEditorSkeletonProps } from './price-editor.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function PriceEditor(_props: PriceEditorProps) {
  return <Stub name="PriceEditor" size="panel" parts={['platform', 'deliverable', 'asked', 'cost', 'sell', 'margin', 'mark', 'save bar', 'packages']} />
}
export function PriceEditorSkeleton(_props: PriceEditorSkeletonProps) {
  return <Stub name="PriceEditorSkeleton" size="panel" parts={['rows']} />
}
