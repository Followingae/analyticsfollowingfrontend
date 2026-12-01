import type { ReadDef } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'

/** A client as it is offered. groups: their WhatsApp groups by name, as the client's record holds them. */
export interface PickClient {
  ref: EntityRef
  /** The person works on them: these stand first, the one logged last at the head. */
  yours: boolean
  /** Open entries. A count is a fact and is drawn at zero. null: not known. */
  open: number | null
  last_logged_at: string | null
  groups: readonly { name: string; link: string | null }[]
  /** Live campaigns. None: the second step is left out and it lands on General. */
  campaigns: number | null
  prospect: boolean
  merchant: boolean
}
/** A campaign of the chosen client, with its UAE days. Ended ones stand behind a disclosure. */
export interface PickCampaign { ref: EntityRef; starts: string | null; ends: string | null; live: boolean }
/** What an entry is about: a client, and one of their campaigns or General. */
export interface ClientPlace { client: EntityRef; campaign: EntityRef | 'general' }
interface Common {
  /** Its accessible name: "Client and campaign". */
  label: string
  clients: (text: string) => ReadDef<readonly PickClient[]>
  campaigns: (clientId: string) => ReadDef<readonly PickCampaign[]>
}
/** The client first, then one of their live campaigns or General. A client the person cannot open is never offered. Backspace in an empty search of
 *  the second step goes back to the clients. On a phone it fills the screen: the clients as tiles. tiles: the same tiles in a scrolling double row
 *  at the head of the quick log on a phone, which fold into one chip with "change" once chosen. inline: opened by a # at the caret. */
export type ClientCampaignPickerProps = Common & (
  | { form?: 'chips' | 'tiles'; value: ClientPlace | null; onChange: (place: ClientPlace) => void; /** Set by the place it was opened from: shown as fixed chips with a small "change". */ fixed?: boolean; error?: string | null }
  | { form: 'inline'; text: string; onChange: (place: ClientPlace) => void; onDismiss: () => void }
  | { form: 'filter'; value: readonly EntityRef[]; onChange: (clients: readonly EntityRef[]) => void })
