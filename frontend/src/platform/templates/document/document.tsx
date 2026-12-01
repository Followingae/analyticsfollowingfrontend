import { Stub } from '@/platform/core/feedback/stub'
import type { DocumentProps } from './document.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Document(_props: DocumentProps) {
  return <Stub name="Document" size="page" parts={['contents', 'text', 'on this page', 'search']} />
}
