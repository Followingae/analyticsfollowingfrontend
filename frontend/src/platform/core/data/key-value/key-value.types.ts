import type { ReactNode } from 'react'

export interface KeyValueItem {
  label: string
  /** Text, Money, a figure, a PersonChip, a StatusChip, a time, a link. null: not known. */
  value: ReactNode
  /** What is not known, in words, for the Dash that then stands there. Left out: an item without a value is not drawn. */
  what?: string
  /** The plain text a copy button copies: a phone number, an address, an id. */
  copy?: string
  /** A key of ports.why. */
  why?: string
  /** The value becomes this control on a press, where the role may change it. done: call when it was saved or left. */
  edit?: (done: () => void) => ReactNode
}
/** Facts as label and value. strip: side by side under a header. list: rows, label left. stacked: label over value. A template's Fact is an item. */
export interface KeyValueProps {
  items: readonly KeyValueItem[]
  form?: 'strip' | 'list' | 'stacked'
  /** strip: how many stand before the rest folds behind "Details" on a phone. */
  show?: number
}
export interface KeyValueSkeletonProps { form?: KeyValueProps['form']; count?: number }
