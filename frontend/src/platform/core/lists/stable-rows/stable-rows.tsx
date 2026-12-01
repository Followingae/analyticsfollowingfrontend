'use client'
import type { UseStableRows } from './stable-rows.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
/** Not built yet: the rows as they are given. Nothing waits. */
export const useStableRows: UseStableRows = (rows) => ({ rows, newer: 0, merge: () => undefined })
