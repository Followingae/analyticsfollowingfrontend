import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'
import type { Owner } from '@/platform/state/define'

/** The last time a client was reminded: how, and by whom. automatic: the one bundled email a merchant or a brand of an App Campaign may get. */
export interface LastReminder { at: string; how: 'email' | 'whatsapp' | 'automatic'; by: EntityRef | Owner | null }
/** A button that reminds a client of what waits for them, and beside it a way to chase in their chat group instead. Reminding opens the confirm
 *  with the email exactly as it goes and every recipient. Chasing copies a ready line and then asks whether it was sent, to write the chase
 *  down. It is never automatic for an agency client. Reminded today it says when, and asks before a second one. Without an address on file
 *  the email is not offered. */
export interface RemindClientButtonProps {
  client: EntityRef
  /** Pieces that wait. 0: not drawn. */
  waiting: number
  /** The client's grants and blocks for reminding. */
  row?: Allowed | null
  last: LastReminder | null
  /** The ready line that chasing copies. null: chasing is not offered. */
  line: string | null
  /** The client's chat group. null: none is linked, and only the copying is offered. */
  groupHref: string | null
  onRemind: () => void
  /** The person said whether they sent the copied line. */
  onChased: (sent: boolean) => void
  press?: Press | null
  size?: 'sm' | 'md'
}
