'use client'
import type { RecordSheetProps, RecordSheetSkeletonProps, SheetHostProps, Sheets } from './record-sheet.types'

/** Nothing is drawn here yet, so nothing that is asked for opens. */
export const createSheets = (): Sheets => ({ open: () => undefined, close: () => undefined, subscribe: () => () => undefined, shown: () => null })
export function SheetHost(_props: SheetHostProps) { return null }
export function RecordSheet(_props: RecordSheetProps) { return null }
export function RecordSheetSkeleton(_props: RecordSheetSkeletonProps) { return null }
