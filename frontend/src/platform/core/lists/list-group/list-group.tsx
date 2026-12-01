import { Stub } from '@/platform/core/feedback/stub'
import type { ListGroupProps } from './list-group.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ListGroup({ children }: ListGroupProps) {
  return <Stub name="ListGroup" size="block" parts={['label', 'count', 'action', 'rows']}>{children}</Stub>
}
