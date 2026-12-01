import type { ReactNode } from 'react'
import type { PageHead } from '@/platform/templates/types'

/** The head of a page that is not a record: its name as the one h1, at most one line under it, and at its end one primary action, one secondary
 *  and everything else behind More. An action is declared, never drawn: one the server does not grant leaves its place empty, and no other is
 *  moved up into it. On a phone the primary goes into the top bar. */
export interface PageHeaderProps extends PageHead {
  /** What is counted beside the title, for a screen reader: "creators". */
  noun?: { one: string; many: string }
  /** At its end, before the actions: the period of a report. */
  trailing?: ReactNode
}
