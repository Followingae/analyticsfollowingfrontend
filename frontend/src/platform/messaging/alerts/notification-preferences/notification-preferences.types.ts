import type { Act } from '@/platform/data/act'
import type { Ports } from '@/platform/data/ports'
import type { ReadDef } from '@/platform/data/query'
import type { PushState } from '@/platform/messaging/phone/push-permission'

/** One kind of alert and how it reaches the person. The bell always has it: it is the record. locked: it cannot be turned off, and why. */
export interface AlertKind { key: string; label: string; push: boolean; digest: boolean; locked: string | null }
/** A phone or a computer that gets alerts. */
export interface AlertDevice { id: string; label: string; seen_at: string | null }
/** How alerts reach the person, with the server's own names. The quiet hours are the team's rule and are shown, not changed. */
export interface AlertPrefs {
  kinds: readonly AlertKind[]
  quiet_from: string
  quiet_to: string
  quiet_says: string
  daily: boolean
  daily_at: readonly string[]
  devices: readonly AlertDevice[]
}
/** One change: a kind on one way, or the digest. */
export interface AlertPrefChange { id: string; kind: string; push?: boolean; digest?: boolean }
/** A person's own choice of how they hear about things: the kinds as rows, the bell, the phone and the digest as columns, the quiet hours as a strip of
 *  the day, being away with who stands in, and the devices with a way to remove each. The bell is always ticked. Saved on every change, with a quiet
 *  "Saved"; a refused one goes back and says why under its row. Who gets which events is leadership's own page. */
export interface NotificationPreferencesProps {
  prefs: ReadDef<AlertPrefs>
  save: Act<AlertPrefChange, unknown, 'savePrefs'>
  removeDevice: Act<{ id: string }, unknown, 'removeDevice'>
  /** This device. null: alerts on devices are not there yet, and neither block is drawn. */
  device: { id: string | null; push: PushState; onTurnOn: () => void; onTurnOff: () => void; onInstall: () => void } | null
  /** Being away. null: not drawn. */
  duty: Ports['duty']
}
export interface NotificationPreferencesSkeletonProps { kinds?: number }
