import type { ControlProps } from '@/platform/core/forms/field'
import type { SearchGroup } from '@/platform/data/ports'
import type { ReadDef } from '@/platform/data/query'

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
/** One branch creators go to, under the names the server keeps it by. Times are the UAE clock, as "12:00". */
export interface BriefLocation {
  name?: string | null
  address?: string | null
  area?: string | null
  /** A link to the place, as it was pasted. */
  map_url?: string | null
  days?: readonly Weekday[]
  from?: string | null
  to?: string | null
  /** Creators in one slot. */
  per_slot?: number | null
  notes?: string | null
}
export interface VisitAnswer {
  /** null: not said. */
  needed?: boolean | null
  locations?: readonly BriefLocation[]
  details?: string | null
  booking?: string | null
  when?: string | null
  guests?: number | null
}
/** Whether creators come, and to which branches: each a card with its name, its place, the days, the hours, how many come at once and a note. A place
 *  is a name, an area and a link that opens a map: no map is drawn here. A link nobody can read is kept as text, and the line says that we confirm
 *  the pin. These become the venue and the slots of a visit, so they are kept in the same shape. */
export interface VisitLocationsFieldProps extends ControlProps<VisitAnswer> {
  /** visit: slots. pickup: opening hours alone. read: the answer in words. */
  form?: 'visit' | 'pickup' | 'read'
  /** Finds a place by typing, where the server has a way to. null: the place is typed. */
  find?: ((text: string) => ReadDef<readonly SearchGroup[]>) | null
  /** Branches whose place could not be found, by their index. */
  unfound?: readonly number[]
  /** Parts the helper filled and nobody has confirmed. */
  proposed?: readonly (keyof VisitAnswer)[]
  onConfirm?: (part: keyof VisitAnswer) => void
}
