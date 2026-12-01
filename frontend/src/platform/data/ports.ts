'use client'
import { createContext, useContext } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { EntityRef, Kind } from '@/platform/lib/entity'
import type { Act } from './act'
import type { ReadDef } from './query'

/** A fact is text, a time or an amount with its side. An amount never stands in a text, so no peek can say one to whoever may not see it. */
export type PeekFact = { label: string; value: string } | { label: string; at: string } | { label: string; cents: number | null; side: 'cost' | 'sell' | 'margin' | 'payout' | 'own' }
export interface PeekData extends Allowed { ref: EntityRef; state: { map: string; value: string | null; late?: boolean } | null; facts: readonly PeekFact[]; media?: readonly string[] }
export interface SearchGroup { label: string; rows: readonly (EntityRef & { meta?: string; state?: { map: string; value: string } })[] }
/** query is the address without id and open: filters, sorts, shape and columns. shared: the team's, changed by its owner and leadership. */
export interface SavedView { id: string; name: string; screen: string; query: string; own: boolean; shared: boolean; isDefault: boolean }
export interface Draft { text: string; body?: unknown; at: string }
export interface Prefs { density: 'comfortable' | 'compact'; theme: 'system' | 'light' | 'dark'; calm: boolean; rail: boolean; singleKeys: boolean; toastMs: 6000 | 20000 | 0 }
export interface StoredFile { id: string; name: string; type: string; size: number; url: string }
/** Where a private file can be read from until a moment, five minutes after it was asked for. Nothing keeps it longer. */
export interface FileAddress { url: string; name: string; type: string; until: string }
export interface DutyNow { who: EntityRef | null; until: string | null; next: EntityRef | null; me: boolean; away: readonly { id: string; cover: EntityRef | null; until: string }[] }
/** Everything a component needs from outside that is not a prop. Implemented once in shell/ports.ts over api/, and once in kit/fixtures/ports.ts.
 *  A port that is null is a feature this surface does not have, and draws nothing. */
export interface Ports {
  /** null in the answer: no access, so the name stays plain text. surface: today leaves every amount out, on the server. */
  peek: (kind: Kind, id: string, surface?: 'today') => ReadDef<PeekData | null>
  search: (text: string, scope: 'all' | 'people' | 'records' | 'actions', within?: EntityRef) => ReadDef<readonly SearchGroup[]>
  people: (text: string, forWhat?: { client?: string; campaign?: string }) => ReadDef<readonly SearchGroup[]>
  records: (text: string, kinds: readonly Kind[], client?: string) => ReadDef<readonly SearchGroup[]>
  labels: () => ReadDef<readonly { id: string; name: string }[]>
  views: { list: (screen: string) => ReadDef<readonly SavedView[]>; save: Act<Omit<SavedView, 'id'> & { id?: string }, SavedView, 'saveView'>; share: Act<{ id: string }, SavedView, 'shareView'>; remove: Act<{ id: string }, null, 'removeView'> } | null
  drafts: { read: (place: string) => Promise<Draft | null>; write: (place: string, d: Draft) => void; drop: (place: string) => void }
  prefs: { now: () => Prefs; subscribe: (f: () => void) => () => void; set: (p: Partial<Prefs>) => void }
  /** The last choice of columns, shape and pane sizes of one screen, in this browser. What a person wants everywhere is a saved view. */
  memory: { get: (screen: string) => string | null; set: (screen: string, query: string) => void }
  counts: () => ReadDef<Readonly<Record<string, number>>>
  /** The (i) of a place: at most three sentences and the Guide section they come from. null: no such key, and no (i) is drawn. A client's root knows its own keys only. */
  why: (key: string) => { text: string; guide: string } | null
  duty: { now: () => ReadDef<DutyNow>; set: Act<{ id: string; on: boolean }, unknown, 'setDuty'>; handOver: Act<{ to: string }, unknown, 'handOver'>; away: Act<{ until: string | null; cover: string | null }, unknown, 'setAway'> } | null
  upload: (file: File, o: { subject: EntityRef | null; onProgress: (share: number) => void; signal: AbortSignal }) => Promise<StoredFile>
  /** A file the server named by its id: its address, asked for when it is drawn or opened and never kept past its end. null: a page without a person. */
  files: ((id: string) => ReadDef<FileAddress>) | null
  here: { people: (at: EntityRef) => readonly EntityRef[]; subscribe: (f: () => void) => () => void }
  report: (e: { what: 'state' | 'drift' | 'draw' | 'flaw'; detail: string; file?: File }) => void
  /** Another page. Only this, a real link and the browser's own Back leave a page; useAddress changes the one that is open. */
  go: (href: string, o?: { replace?: boolean }) => void
  /** Opens a collected sheet by its file name (6.4), with what it needs. Nothing about it is in the address. */
  sheet: (name: string, props?: Readonly<Record<string, unknown>>) => void
  /** False on brand surfaces, share links and for view-only logins: names are plain text, nothing peeks. */
  links: boolean
}
const Ctx = createContext<Ports | null>(null)
export const PortsProvider = Ctx.Provider
export function usePorts(): Ports { const p = useContext(Ctx); if (p === null) throw new Error('A platform component was drawn outside FpRoot.'); return p }
