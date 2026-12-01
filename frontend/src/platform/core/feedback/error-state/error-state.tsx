import { Stub } from '@/platform/core/feedback/stub'
import type { BoundaryProps, ErrorStateProps } from './error-state.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ErrorState(_props: ErrorStateProps) {
  return <Stub name="ErrorState" size="tile" parts={['dot', 'what', 'sentence', 'try again', 'details']} />
}
/** Not built yet: its children are drawn as they are, and nothing is caught. */
export function Boundary({ children }: BoundaryProps) {
  return <>{children}</>
}
