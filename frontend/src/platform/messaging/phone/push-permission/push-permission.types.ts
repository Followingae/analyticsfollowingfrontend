import type { Press } from '@/platform/data/act'

/** Where alerts on this device stand. needs-app: an iPhone without the app on its home screen. away: the server has no keys yet. */
export type PushState = 'off' | 'on' | 'denied' | 'needs-app' | 'unsupported' | 'away'
/** Turns alerts on for this device: a card at the head of Today, never a box over it: what will reach the person and what will not, and one button. Only
 *  that press asks the browser. Turned on, it is one line for a moment and leaves. Denied, it says in one line how to allow it. line: inside the
 *  preferences. unsupported and away: nothing is drawn as a card. */
export interface PushPermissionProps {
  state: PushState
  form?: 'card' | 'line'
  /** The team's quiet hours in words: "9:00 to 17:00". */
  quiet: { from: string; to: string }
  onTurnOn: () => void
  /** line: turns it off here. */
  onTurnOff?: () => void
  /** needs-app: shows how the app is put on the home screen. */
  onInstall?: () => void
  /** card: put away. */
  onClose?: () => void
  press?: Press | null
}
