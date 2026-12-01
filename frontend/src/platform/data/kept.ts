'use client'
import { createContext, useContext, useSyncExternalStore } from 'react'
import * as z from 'zod/mini'
import { openStore } from '@/platform/bridge/store'
import { asApiError, call } from './http'
import { Outbox, type Delivery, type Waiting } from './outbox'

/** What waits on this device for whoever is signed in. null: there is nothing here that could keep it. */
export const OutboxContext = createContext<Outbox | null>(null)
const NONE: readonly Waiting[] = [], none = () => NONE, never = () => () => undefined
export const useOutbox = (): Outbox | null => useContext(OutboxContext)
/** Oldest first. OfflineBanner says how many, and a refused one shows its sentence. */
export function useKept(): readonly Waiting[] { const box = useContext(OutboxContext); return useSyncExternalStore(box?.subscribe ?? never, box?.waiting ?? none, none) }
/** One kept entry, sent under the key it was written with. What the server reads and will not have is refused; everything else is tried again later. */
export async function deliver(w: Waiting): Promise<Delivery> {
  try { await call(z.unknown(), 'POST', w.path, { body: w.body, idem: w.idem }); return 'sent' } catch (e) {
    const { kind, code, message } = asApiError(e).problem, read = kind === 'invalid' || kind === 'refused' || kind === 'missing' || (kind === 'conflict' && code !== 'in_progress')
    return read ? { refused: message } : 'later'
  }
}
/** What this person wrote on this device without a connection. null: the device has no storage, so nothing may be promised. */
export async function openOutbox(who: string): Promise<Outbox | null> { const store = await openStore<Waiting>('outbox'); return store === null ? null : new Outbox(store, who, deliver) }
