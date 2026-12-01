import { Stub } from '@/platform/core/feedback/stub'
import type { TagListProps, TagProps } from './tag.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Tag(_props: TagProps) {
  return <Stub name="Tag" size="chip" parts={['glyph', 'label', 'count']} />
}
export function TagList(_props: TagListProps) {
  return <Stub name="TagList" size="chip" parts={['tags', '+n']} />
}
