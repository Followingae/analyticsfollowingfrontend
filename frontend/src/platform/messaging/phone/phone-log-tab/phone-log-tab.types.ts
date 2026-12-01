import type { PhoneNavItem } from '@/platform/core/shell/phone-nav'
import type { EntityRef } from '@/platform/lib/entity'

/** The pill that logs something, over the phone's bar: on the Log, on a client and on a campaign. It slides away while the page is read downwards and
 *  comes back on the way up, and it is not there while the keyboard is open. From 48rem it is not drawn: the page's own primary is. */
export interface PhoneLogTabProps {
  /** The record the page is about, for its name: "Log something about Brand Co". null: the Log itself. */
  about: EntityRef | null
  onLog: () => void
}
/** The Log's place on the phone's bar: its glyph, its word, how many entries are new to the person, and a long press that opens the quick log from
 *  anywhere. The bar itself is the shell's and draws it. */
export type PhoneLogItem = (o: { current: boolean; unread: number | null; onHold: () => void }) => PhoneNavItem
