'use client'
import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { grant, type Can, type Me } from '@/platform/data/wire.pure'
import type { Owner } from '@/platform/state/define'
import { isKnown, verbOf, type VerbId } from '@/platform/state/verb'

export type Role = 'founder' | 'cofounder' | 'ceo' | 'talent' | 'account' | 'sales' | 'view_only' | 'brand' | 'merchant'
export interface Sees { cost: boolean; sell: boolean; margin: boolean; payout: boolean }
export interface Viewer {
  /** resolving: nothing that depends on who this is may be drawn. Widening late is fine, guessing wide is not. */
  status: 'resolving' | 'ready'
  id: string
  name: string
  image: string | null
  role: Role
  money: Sees
  /** The server's action key to what this person may do with it. Nothing is worked out from the role. */
  can: Can
  /** For the menu and page gates only, never for a button. */
  modules: Readonly<Record<string, 'view' | 'write' | 'full'>>
  viewOnly: boolean
  /** Whose next moves draw the yours dot. Drawing only. */
  owns: readonly Owner[]
}
/** GET me, read by openMe, as the viewer of this tab. */
export const viewerOf = (m: Me): Viewer => ({ ...m, status: 'ready', role: m.role as Role, modules: m.modules as Viewer['modules'], owns: m.owns as Viewer['owns'] })
const NONE: Sees = { cost: false, sell: false, margin: false, payout: false }
export const NOBODY: Viewer = { status: 'resolving', id: '', name: '', image: null, role: 'view_only', money: NONE, can: {}, modules: {}, viewOnly: true, owns: [] }
const Ctx = createContext<Viewer>(NOBODY)
export function ViewerProvider({ viewer, children }: { viewer: Viewer; children: ReactNode }) { return <Ctx.Provider value={viewer}>{children}</Ctx.Provider> }
export const useViewer = (): Viewer => useContext(Ctx)

/** Today and the office wall: no component under it draws an amount, whatever it was sent. MoneyGround stands once in the root, around the hosts,
 *  so a sheet or a peek opened from such a page draws none either. The one exception is ConfirmHost: a question about money that a person asked for by pressing. */
const Inside = createContext(false), Ground = createContext<{ hidden: boolean; hide: (by: number) => void }>({ hidden: false, hide: () => undefined })
export function MoneyGround({ children }: { children: ReactNode }) {
  const [n, setN] = useState(0), value = useMemo(() => ({ hidden: n > 0, hide: (by: number) => setN((x) => x + by) }), [n])
  return <Ground.Provider value={value}>{children}</Ground.Provider>
}
/** Wraps a page: at once for what it draws, and for the hosts while it is mounted. */
export function NoMoney({ children }: { children: ReactNode }) {
  const { hide } = useContext(Ground)
  useLayoutEffect(() => { hide(1); return () => hide(-1) }, [hide])
  return <Inside.Provider value>{children}</Inside.Provider>
}
/** Around ConfirmHost and nothing else. */
export function MoneyAsked({ children }: { children: ReactNode }) { return <Inside.Provider value={false}><Ground.Provider value={{ hidden: false, hide: () => undefined }}>{children}</Ground.Provider></Inside.Provider> }
/** The one question every part that draws an amount asks: what this person sees, here. */
export function useSees(): Sees { const v = useContext(Ctx), inside = useContext(Inside), ground = useContext(Ground); return inside || ground.hidden ? NONE : v.money }

/** Every row and record the server sends. can: only where this record changes the answer of /me. blocked: theirs, but not now, with the sentence. mine: overrides the dot. */
export interface Allowed { can?: Can | undefined; blocked?: Readonly<Record<string, string>> | undefined; mine?: boolean | null | undefined }
/** The row's own answer first, then the person's. null: the button is not drawn. */
export function grantOf(viewer: Viewer, id: VerbId, row?: Allowed | null): 'do' | 'submit' | null {
  if (!isKnown(id)) return null
  const { act } = verbOf(id)
  if (act === null) return 'do'
  const g = grant(row?.can && Object.hasOwn(row.can, act) ? row.can[act] : Object.hasOwn(viewer.can, act) ? viewer.can[act] : undefined)
  return g === 'no' ? null : g
}
export interface Offer { verb: VerbId; mode: 'do' | 'submit'; /** Menus, bulk bars, the command bar. */ label: string; /** The primary or next-action button. */ button: string; /** Why it cannot be pressed now. The control stays focusable and says so. */ blocked: string | null }
/** The only way a component decides whether an action is drawn and what it says. */
export function offers(viewer: Viewer, row: Allowed | null | undefined, verbs: readonly VerbId[]): Offer[] {
  return verbs.flatMap((id): Offer[] => {
    const mode = grantOf(viewer, id, row)
    if (mode === null) return []
    const v = verbOf(id), blocked = v.act === null ? null : row?.blocked?.[v.act] ?? null
    return [mode === 'do' ? { verb: id, mode, label: v.label, button: v.label, blocked } : { verb: id, mode, label: `${v.label}, for approval`, button: v.asked ?? 'Send for approval', blocked }]
  })
}
export const isYours = (viewer: Viewer, owner: Owner, row?: Allowed | null): boolean => row?.mine ?? viewer.owns.includes(owner)
