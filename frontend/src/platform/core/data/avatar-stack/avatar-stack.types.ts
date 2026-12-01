import type { EntityRef } from '@/platform/lib/entity'

/** Up to four faces that overlap, then "+6". It opens the list of everybody, each name a link. Nobody: not drawn. */
export interface AvatarStackProps {
  /** Who they are, for a screen reader: "On this record now". */
  label: string
  people: readonly (EntityRef & { /** A role, never a title of ours: "Talent". */ role?: string | null; /** What they are doing here: "Editing prices". */ doing?: string | null })[]
  size?: 24 | 32
  /** How many faces stand before the "+6". */
  max?: 2 | 3 | 4
  /** Only people who are here now, each with the presence dot. */
  presence?: boolean
}
