import { Stub } from '@/platform/core/feedback/stub'
import type { LogThisActionProps, UseLogThis } from './log-this-action.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LogThisAction(_props: LogThisActionProps) {
  return <Stub name="LogThisAction" size="control" parts={['log this', 'open']} />
}
/* Not built yet: it opens nothing. */
export const useLogThis: UseLogThis = () => () => undefined
