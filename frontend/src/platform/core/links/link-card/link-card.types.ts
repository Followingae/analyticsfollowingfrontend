import type { IconKey } from '@/platform/icons/map'

/** A door to a place where work waits, or to a page of an index. Never a second copy of the menu. */
export interface LinkCardProps {
  href: string
  label: string
  icon: IconKey
  meta?: string | null
  /** Work that waits there. null or 0: no pill. */
  count?: number | null
  /** card: a panel. row: a line inside a panel. */
  form?: 'card' | 'row'
}
