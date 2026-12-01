import type { Clock } from '@/platform/messaging/inbox/conversation-list-item'

/** How long a message on live work still has before somebody else is told: a ring that empties over the hour and "Reply in 42m", warn in the last
 *  quarter, then "Over by 12m, on duty told" and "Founder told". It counts working time, which is the server's to say: the browser only reads the
 *  instant it is due. answered: a reply was sent, the ring fills and it leaves. No clock: not drawn. */
export interface ReplyClockProps {
  clock: Clock | null
  form?: 'chip' | 'inline'
  answered?: boolean
}
