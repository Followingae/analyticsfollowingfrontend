import type { Allowed } from '@/platform/access/viewer'
import type { ReadDef } from '@/platform/data/query'

/** Somebody of the team as the Log names them. cover: who stands in while they are away, as a name. */
export interface Teammate { id: string; name: string; /** A role in words: "Account Manager". */ role: string; image?: string | null | undefined; away: boolean; cover: string | null }
/** One person of the list, with how much they carry. */
export interface OwnerChoice {
  /** null: the place where an account manager would stand, and there is none. blocked says so. */
  person: Teammate | null
  /** Open entries, or open conversations in a chat. null: not known, and not drawn. */
  open: number | null
  /** Offered first: the client's account manager. */
  default: boolean
  /** They cannot be chosen, and why: "They do not work on this client." */
  blocked: string | null
}
/** The people who may own it, in the groups they are offered in. */
export interface Owners { me: OwnerChoice | null; account: readonly OwnerChoice[]; duty: readonly OwnerChoice[]; team: readonly OwnerChoice[] }
/** Who holds it. At rest a face and a name, or a dashed circle with "No owner". It opens a list in groups: "Me" always first, the account team,
 *  who is on duty, everybody else, each with a face, a role and how much they carry. Somebody who is away stands quiet with their cover, who is
 *  offered in the row beneath. One who cannot open the client is shown with the sentence and cannot be chosen. Nobody is ever chosen by itself. */
export interface OwnerPickerProps {
  /** Its accessible name: "Owner", "To", "Answers". */
  label: string
  value: Teammate | null
  /** Where the people are asked for, by what is typed. */
  owners: (text: string) => ReadDef<Owners>
  onChange: (person: Teammate) => void
  /** Offered at the foot where nobody may hold it: a conversation goes back to whoever is on duty. Left out: an owner is needed. */
  onClear?: () => void
  /** field: in a form. chip: at rest on a record, opens on a press. inline: opened by an @ at the caret, the list alone.
   *  face: a small face with a caret, in the head of a conversation. */
  form?: 'field' | 'chip' | 'inline' | 'face'
  /** A conversation puts talent first and counts conversations. */
  of?: 'entry' | 'conversation'
  /** inline: what was typed after the @. */
  text?: string
  /** inline: Escape, or nobody fits. */
  onDismiss?: () => void
  /** The record it belongs to: its grants and its blocks. Where the server does not grant it the owner stands as text. */
  row?: Allowed | null
  working?: string | false
  /** What the server refused, under it. */
  error?: string | null
}
