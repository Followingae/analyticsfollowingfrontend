import { Stub } from '@/platform/core/feedback/stub'
import type { SortableItemProps, SortableRootProps } from './sortable.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function SortableRoot<T extends { id: string }>({ children }: SortableRootProps<T>) {
  return <Stub name="SortableRoot" size="block" parts={['items', 'move menu']}>{children}</Stub>
}
export function SortableItem({ children }: SortableItemProps) {
  return <Stub name="SortableItem" size="row" parts={['handle', 'content']}>{typeof children === 'function' ? children({ dragging: false }) : children}</Stub>
}
