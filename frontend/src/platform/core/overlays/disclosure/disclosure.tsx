import { Stub } from '@/platform/core/feedback/stub'
import type { DisclosureProps } from './disclosure.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Disclosure({ children }: DisclosureProps) {
  return <Stub name="Disclosure" size="row" parts={['chevron', 'label', 'count']}>{children}</Stub>
}
