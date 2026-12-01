import type { ReactNode } from 'react'
import type { Press } from '@/platform/data/act'
import type { Message, MessageRowProps } from '@/platform/messaging/threads/message-row'

/** What a WhatsApp message carries beyond its words. */
export interface WhatsAppExtra {
  /** A template we sent: its name, and its buttons as they were drawn, which cannot be pressed here. */
  template: { name: string; buttons: readonly string[] } | null
  /** A place that was shared: its name and a link that opens the reader's own map. No map is drawn. */
  place: { name: string; area: string | null; href: string | null } | null
  /** A contact that was shared: the name, and never the number. */
  contact: { name: string } | null
  /** The number it left from. Leadership's only, and in the tooltip of the time. */
  line: string | null
}
/** A WhatsApp message as a line of the stream, flat like every other and never in a green bubble: the mark after the time, ticks for what we sent (one
 *  sent, two delivered, two in ink read), a template in its frame, a place and a contact as tiles of their own. What failed says the provider's
 *  reason in plain words. */
export interface WhatsAppMessageProps {
  message: Message
  extra: WhatsAppExtra | null
  follows?: boolean
  landed?: boolean
  focused?: boolean
  actions?: ReactNode
  onOpenEntry?: MessageRowProps['onOpenEntry']
  /** A failed line: its words go back into the field. */
  onWriteAgain?: () => void
  press?: Press | null
}
/** How far a message has come, as ticks and as words. */
export interface DeliveryTicksProps { delivery: Message['delivery'] }
