import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'

/** The bar that sends the chosen pieces of one campaign to its client for review: their posters, how many they are and for which campaign,
 *  when they will be due, and the one button. A press always asks first, naming the client and the count. The window starts when they are
 *  sent. An agency client is not emailed unless the person ticks it, which is then asked about with the email as it goes. Nothing chosen:
 *  not drawn. */
export interface SendForReviewBarProps {
  /** The chosen pieces. Our own store's posters. */
  items: readonly { id: string; poster: string | null; deliverable: string }[]
  campaign: EntityRef
  client: EntityRef
  /** When they will be due if they are sent now, and in how many working days. null: not known. */
  due: { at: string; days: number } | null
  /** person: this client is told by a person, so an email is a choice. automatic: they get one bundled reminder by themselves. */
  reminders: 'person' | 'automatic'
  /** person: also email the client. */
  alsoEmail?: boolean
  onAlsoEmail?: (on: boolean) => void
  /** The grants and the blocks of sending these pieces: one without a caption blocks them all, and says so. */
  row?: Allowed | null
  onSend: () => void
  press?: Press | null
}
