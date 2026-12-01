import { Stub } from '@/platform/core/feedback/stub'
import type { WorkspaceProps } from './workspace.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Workspace<S extends string>(_props: WorkspaceProps<S>) {
  return <Stub name="Workspace" size="page" parts={['slim head', 'stage tabs', 'picker', 'canvas', 'totals', 'save mark']} />
}
