'use client'
import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { BriefLineProps, BriefRow, MyBriefsListProps } from './my-briefs-list.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function MyBriefsList(_props: MyBriefsListProps) {
  return <Stub name="MyBriefsList" size="page" parts={['head', 'new brief', 'drafts', 'sent briefs', 'row menu', 'the invitation']} />
}
export function BriefLine(_props: BriefLineProps) {
  return <Stub name="BriefLine" size="row-2" parts={['name', 'platforms', 'budget', 'state', 'days', 'continue or open proposal']} />
}
/** Not built yet: no columns. */
export const columns = (): readonly Column<BriefRow>[] => []
