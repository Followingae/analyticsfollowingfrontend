import { Stub } from '@/platform/core/feedback/stub'
import type { Clear } from '@/platform/templates/types'
import type { NextExpected, ReviewEmptyCaughtUpProps } from './review-empty-caught-up.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ReviewEmptyCaughtUp(_props: ReviewEmptyCaughtUpProps) {
  return <Stub name="ReviewEmptyCaughtUp" size="row-2" parts={['check', 'line', 'what comes next', 'the way back']} />
}
/** Not built yet: the line alone, without what comes next. */
export const caughtUp = (_next: NextExpected | null, _now: number): Clear => ({ line: "You're all caught up." })
