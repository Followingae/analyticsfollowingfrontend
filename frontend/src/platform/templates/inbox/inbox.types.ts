export type { Clear, InboxProps } from '@/platform/templates/types'

/** The page while its panes have not answered: the rail from what the device remembers, three groups of messages. */
export interface InboxSkeletonProps { mode?: 'conversation' | 'triage' }
