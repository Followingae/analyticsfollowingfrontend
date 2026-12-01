import type { ControlProps } from '@/platform/core/forms/field'
import type { SearchGroup } from '@/platform/data/ports'
import type { ReadDef } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'

interface Shared {
  /** What stands there while nothing is chosen: "Choose a client". */
  placeholder: string
  /** inline: bare, for a table cell. */
  form?: 'field' | 'inline'
  size?: 'md' | 'sm'
  /** May it be emptied again? */
  clearable?: boolean
}
/** A record or a person, found by typing. find is a definition: ports.people, ports.records or an area's own. What a person may not open is not
 *  offered. Before anything is typed it offers what they picked last. */
export interface ComboboxRecordProps extends Shared, ControlProps<EntityRef | null> {
  kind?: 'record'
  find: (text: string) => ReadDef<readonly SearchGroup[]>
  /** A last row that makes what was typed: "Add Brand Co as a client". Only where the role may, and after close matches were shown. */
  create?: { label: (text: string) => string; onCreate: (text: string) => void; working?: string | false } | null
}
/** One of a list that came with the page and is too long for a Select: a city, a category. */
export interface ComboboxPlainProps extends Shared, ControlProps<string | null> {
  kind: 'plain'
  options: readonly { value: string; label: string; meta?: string }[]
}
export type ComboboxProps = ComboboxRecordProps | ComboboxPlainProps
