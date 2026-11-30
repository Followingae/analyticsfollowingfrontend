import type { IconKey } from '../icons/map'
import type { VerbId } from './verb'

export type Tone = 'neutral' | 'info' | 'good' | 'warn' | 'bad'
/** Who holds the next move, and the words for them. Roles, never names. brand: null is never said to a client. */
export const OWNER_LABEL = {
  founder: { team: 'the founder', brand: null }, leadership: { team: 'leadership', brand: null }, talent: { team: 'Talent', brand: 'Following' }, account: { team: 'the Account Manager', brand: 'your Account Manager' }, sales: { team: 'Sales', brand: null },
  finance: { team: 'finance', brand: null }, duty: { team: 'whoever is on duty', brand: null }, entry_owner: { team: 'its owner', brand: null }, client: { team: 'the client', brand: 'you' }, creator: { team: 'the creator', brand: 'the creator' },
  venue: { team: 'the venue', brand: 'the venue' }, campaign_manager: { team: 'CampaignManager', brand: 'Following' }, scout: { team: 'ScoutOutreach', brand: null }, system: { team: 'the system', brand: null }, nobody: { team: 'nobody', brand: null },
} as const satisfies Record<string, { team: string; brand: string | null }>
export type Owner = keyof typeof OWNER_LABEL

interface Def<S extends string> {
  label: string
  tone: Tone
  icon: IconKey
  /** The first one owns it, the rest may also make the move. */
  owner: readonly [Owner, ...Owner[]]
  /** The one next action, drawn only when the server grants it. */
  next: VerbId | null
  /** Where it may go by hand, and the verb that takes it there. Two verbs: the first is a drag's, both stand in the menu, each offered by its own grant. */
  moves: Readonly<Partial<Record<S, VerbId | readonly [VerbId, VerbId, ...VerbId[]]>>>
  /** Days in this state before its age turns warn, then bad. Default 4 and 8. */
  limit?: readonly [warn: number, bad: number]
  /** What changes when the promised time has passed. Lateness is never a state of its own. */
  late?: { label?: string; owner?: Owner; next?: VerbId }
  /** The normal, quiet state: no chip on cards. */
  quiet?: true
  /** Nothing more has to happen. Sorts last. May still offer Reopen. */
  end?: true
}
/** brand: what a brand or merchant reads. null: never drawn there. */
export interface StateDef<S extends string> extends Def<S> { brand?: string | null }
export interface StateMap<S extends string = string> {
  readonly entity: string
  readonly order: readonly S[]
  readonly states: Readonly<Record<S, StateDef<S>>>
  /** Every value the server or the database can hold, to the state it means. */
  readonly from: Readonly<Record<string, S>>
  /** A brand or merchant may see this map, so every state says what they read. Left out: nothing of it is ever drawn there. */
  readonly brand?: true
  /** Lanes the server computes. Nothing moves by hand except through its verbs. */
  readonly computed?: true
}
export function defineStates<const S extends string>(map: { entity: string; brand: true; computed?: true; order: readonly NoInfer<S>[]; states: { [K in S]: Def<NoInfer<S>> & { brand: string | null } }; from: Record<string, NoInfer<S>> }): StateMap<S>
export function defineStates<const S extends string>(map: { entity: string; brand?: never; computed?: true; order: readonly NoInfer<S>[]; states: { [K in S]: Def<NoInfer<S>> & { brand?: never } }; from: Record<string, NoInfer<S>> }): StateMap<S>
export function defineStates(map: StateMap): StateMap { return map }

/** The state a value means, or null. Never guesses. */
export function stateOf<S extends string>(map: StateMap<S>, raw: string | null | undefined): S | null {
  return raw !== null && raw !== undefined && Object.hasOwn(map.from, raw) ? (map.from[raw] ?? null) : null
}
/** The moves of a state as a menu lists them: one line per target and verb, in the map's order. */
export function movesOf<S extends string>(map: StateMap<S>, at: S): { to: S; label: string; verb: VerbId; drag: boolean }[] {
  const m: Readonly<Record<string, VerbId | readonly VerbId[] | undefined>> = map.states[at].moves
  return map.order.flatMap((to) => { const v = m[to], all: readonly VerbId[] = v === undefined ? [] : typeof v === 'string' ? [v] : v; return all.map((verb, i) => ({ to, label: map.states[to].label, verb, drag: i === 0 })) })
}
export interface Resolved { key: string; label: string; tone: Tone; icon: IconKey; owner: Owner; next: VerbId | null; late: boolean; known: boolean }
/** null: a brand must not see this, so nothing is drawn: a map that is not theirs, a state without a word for them, or a value nobody knows.
 *  For the team an unknown value is drawn "Unknown". Both are reported once by the chip. */
export function resolve<S extends string>(map: StateMap<S>, raw: string | null | undefined, o: { brand?: boolean; late?: boolean } = {}): Resolved | null {
  const at = stateOf(map, raw)
  if (o.brand && (map.brand !== true || at === null)) return null
  if (at === null) return { key: raw ?? '', label: 'Unknown', tone: 'neutral', icon: 'circleQuestionMark', owner: 'nobody', next: null, late: false, known: false }
  const d: StateDef<S> = map.states[at], label = o.brand ? d.brand ?? null : d.label
  if (label === null) return null
  const late = o.late === true && d.end !== true
  return {
    key: at, icon: d.icon, late, known: true, label: (late && !o.brand ? d.late?.label : undefined) ?? label,
    tone: late ? (o.brand ? 'warn' : 'bad') : d.tone, owner: (late ? d.late?.owner : undefined) ?? d.owner[0], next: (late ? d.late?.next : undefined) ?? d.next,
  }
}
