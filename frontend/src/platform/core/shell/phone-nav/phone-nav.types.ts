import type { IconKey } from '@/platform/icons/map'

export interface PhoneNavItem {
  id: string
  label: string
  href: string
  icon: IconKey
  /** Unread or waiting. null or 0: no pill. */
  count: number | null
  current: boolean
  /** A long press: the quick log from anywhere, on the Log's place. */
  onHold?: () => void
}
/** The bar at the foot of a phone: four places and More, which opens the menu. Never more than five. It hides while the keyboard is open and
 *  under a sheet that fills the screen. A press on the place that is open goes to the top of its list. */
export interface PhoneNavProps {
  /** Four at most. */
  items: readonly PhoneNavItem[]
  onMore: () => void
  /** A count on More: what waits in a place that is not on the bar. */
  more?: number | null
}
