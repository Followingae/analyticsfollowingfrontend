'use client'
import { createContext, useContext, useEffect, useSyncExternalStore } from 'react'

/** How a screen reaches the one connection of its root. It holds no data: it only says that somebody is looking, and when a record was last heard of. */
export interface LiveDoor {
  /** The connection stands while at least one screen has joined. Answers the way to leave. */
  join: () => () => void
  subscribe: (f: () => void) => () => void
  /** When a record was last changed by anybody while this tab was open. null: not since then. */
  heard: (kind: string, id: string) => number | null
}
export const LiveContext = createContext<LiveDoor | null>(null)
/** A screen that shows what others are doing right now calls this: the inbox, decisions, a live day, a board. Nothing else opens the connection. */
export function useLive(on: boolean = true): void { const door = useContext(LiveContext); useEffect(() => (on && door ? door.join() : undefined), [door, on]) }
const never = () => () => undefined
/** "Changed by somebody at 14:20": the moment, for a field that is being edited and is left alone. */
export function useHeard(kind: string, id: string): number | null { const door = useContext(LiveContext); return useSyncExternalStore(door?.subscribe ?? never, () => door?.heard(kind, id) ?? null, () => null) }
