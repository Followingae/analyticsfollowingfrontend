import type { Viewer } from '@/platform/access/viewer'
import type { Prefs } from '@/platform/data/ports'
import type { IconKey } from '@/platform/icons/map'

/** Behind the person's own face: who they are, whether they are on duty, how the platform looks for them (theme, density, calm motion, how long a
 *  receipt stays, single keys on or off), the keys, the Guide, and the way out. A change applies at once. Signing out asks nothing.
 *  On a phone it is a sheet from the bottom. */
export interface AccountMenuProps {
  viewer: Pick<Viewer, 'name' | 'image'>
  /** Their role in words: "Talent". Never a title of ours. */
  roleName: string
  prefs: Prefs
  onPrefs: (change: Partial<Prefs>) => void
  /** null: there is no rota here. working: the pressed label while it is saved. */
  duty?: { on: boolean; onChange: (on: boolean) => void; working?: string | false } | null
  /** Away until then. */
  away?: { until: string } | null
  /** Offline: a dot on the face. */
  offline?: boolean
  links: readonly { id: string; label: string; href: string; icon: IconKey }[]
  /** Opens the list of keys. */
  onKeys?: () => void
  onSignOut: () => void
}
