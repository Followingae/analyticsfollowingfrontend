import type { Allowed } from '@/platform/access/viewer'
import type { DutyNow } from '@/platform/data/ports'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'

/** Who is on duty now: the face with its ring, "On duty", the name and until when. When it is the person themselves, the way to hand it over. Nobody, out
 *  of hours: live work goes to the founder. A press opens the week. Not known yet or failed: not drawn. */
export interface OnDutyChipProps {
  read: Read<DutyNow>
  onOpen: () => void
  /** Given: "Hand over". */
  onHandOver?: () => void
}
/** Somebody away, with who stands in. until null: not said. */
export interface AwayRow { id: string; who: EntityRef; cover: EntityRef | null; until: string | null }
export interface Shift extends Allowed { id: string; who: EntityRef; cover: EntityRef | null; starts_at: string; ends_at: string; /** Everybody, talent or accounts. */ for_role: string; version: string }
/** One UAE day of the rota. uncovered: nobody is there for it. */
export interface RotaDay { day: string; shifts: readonly Shift[]; away: readonly AwayRow[]; uncovered: boolean }
/** The week as seven rows: the day, who is on duty with their hours and their cover, who is away, and a mark on a day nobody covers. Whoever may
 *  changes a shift in its menu. On a phone it is today and tomorrow, with the way to the week. */
export interface DutyRotaProps {
  read: Read<readonly RotaDay[]>
  onWeek: (by: 1 | -1) => void
  /** Given, for whoever may: a new shift on a day, and the end of one. */
  onAdd?: (day: string) => void
  onRemove?: (shift: Shift) => void
  /** Given, for leadership: somebody is back. */
  onBack?: (away: AwayRow) => void
}
export interface DutyRotaSkeletonProps { days?: number }
