import type { ReactNode } from 'react'
import type { EntityRef } from '@/platform/lib/entity'
import type { RecordProps } from '@/platform/templates/types'

/** The head of one record: its mark, its name as the one h1, its state, four facts, and its next action, which is the map's unless one is given.
 *  The chip is a button here and nowhere else: it lists the moves the map allows and the server grants. While the record is read it is drawn from
 *  what the row that opened it already knew. A record that is not there, or not this person's, is replaced whole: never half a header. */
export interface RecordHeaderProps<S extends string = string>
  extends Pick<RecordProps<S>, 'entity' | 'read' | 'mark' | 'map' | 'state' | 'late' | 'row' | 'facts' | 'next' | 'secondary' | 'more' | 'onVerb' | 'press' | 'cover'> {
  /** full: on its page, 152 high. compact: inside a sheet, three facts, with a way to the full page. condensed: the 56 bar it folds to after scrolling. */
  form?: 'full' | 'compact' | 'condensed'
  /** Where it came from. Left out in a sheet. */
  back?: RecordProps<S>['back']
  /** Colleagues who have this record open now. */
  here?: readonly EntityRef[]
  /** Its stage bar, under the facts. */
  stages?: ReactNode
  /** compact: the address of the full page. */
  href?: string | null
  /** Given: the name can be changed in place. */
  onRename?: (name: string) => void
}
export interface RecordHeaderSkeletonProps { form?: 'full' | 'compact' | 'condensed'; facts?: number }
