'use client'
import { Stub } from '@/platform/core/feedback/stub'
import type { RecordSheetProps, RecordSheetSkeletonProps, SheetHostProps, Sheets } from './record-sheet.types'

/** Nothing is drawn here yet, so nothing that is asked for opens. */
export const createSheets = (): Sheets => ({ open: () => undefined, close: () => undefined, subscribe: () => () => undefined, shown: () => null })
export function SheetHost(_props: SheetHostProps) { return null }
/* Not built yet: a box with its name, where it will stand, with its parts. Its wave replaces this file. */
export function RecordSheet(props: RecordSheetProps) {
  return <Stub name="RecordSheet" size="panel" parts={['header', 'tabs', 'body', 'foot']}>{props.tabs === undefined ? props.children : props.tabs[0]?.body}</Stub>
}
export function RecordSheetSkeleton(_props: RecordSheetSkeletonProps) {
  return <Stub name="RecordSheetSkeleton" size="panel" parts={['header', 'tabs', 'body']} />
}
