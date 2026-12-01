import type { ReactNode } from 'react'

/** The space scale. Its meaning is fixed: s1 glued, s2 paired, s3 and s4 grouped, s6 a panel's inset, s7 a new subject, s8 a new part of the page. */
export type Gap = 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7' | 's8'
interface Flow {
  gap?: Gap
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline'
  justify?: 'start' | 'center' | 'end' | 'between'
  /** What it is to a screen reader. list: a ul, and every child is an item. */
  as?: 'div' | 'section' | 'list' | 'span'
  /** Takes the room that is left in a row or a column around it. */
  grow?: boolean
  children: ReactNode
}
/** A column. Gaps only: no margin ever leaves it. */
export type StackProps = Flow
/** A line that does not wrap. */
export type RowProps = Flow
/** A line that wraps: chips, tags, buttons. */
export type ClusterProps = Omit<Flow, 'justify'>
