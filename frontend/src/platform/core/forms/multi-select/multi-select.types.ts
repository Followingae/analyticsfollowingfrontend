import type { ControlProps } from '@/platform/core/forms/field'
import type { SearchGroup } from '@/platform/data/ports'
import type { ReadDef } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'

interface Shared {
  /** What stands there while nothing is chosen. In a filter bar it is the filter's name: "Country". */
  placeholder: string
  /** tags: what is chosen as removable tags, three then "+4". count: "Country (3)", in a filter bar. */
  trigger?: 'tags' | 'count'
  /** The most that may be chosen, and what the rest then says: "Up to 2 categories". */
  max?: { count: number; line: string } | null
}
/** Several records or people, found by typing. */
export interface MultiSelectRecordProps extends Shared, ControlProps<readonly EntityRef[]> {
  kind?: 'record'
  find: (text: string) => ReadDef<readonly SearchGroup[]>
}
/** Several of a list that came with the page. */
export interface MultiSelectPlainProps extends Shared, ControlProps<readonly string[]> {
  kind: 'plain'
  options: readonly { value: string; label: string; count?: number }[]
}
export type MultiSelectProps = MultiSelectRecordProps | MultiSelectPlainProps
