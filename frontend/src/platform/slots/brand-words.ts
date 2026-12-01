'use client'
import { useSyncExternalStore } from 'react'
import { useArea } from '@/platform/switches/on'

/** The words of today's "Post a brief", which opens a marketplace. With our own briefs on, that name is ours and theirs says what it does. */
export function useBriefWords(): { post: string; line: string; invite: string } {
  const on = useArea('briefs')
  return on ? { post: 'Get creator quotes', line: 'UAE creators send you their quotes.', invite: 'UAE creators send you their quotes.' } : { post: 'Post a brief', line: 'Post a brief and UAE creators send you their quotes.', invite: 'Post a brief. UAE creators send you their quotes.' }
}
/** What waits for this client's approval, said by the part that read it (home.review), so nothing is asked twice. */
export interface Waiting { on: boolean; count: number | null; failed: boolean }
const heard = new Set<() => void>()
let said: Pick<Waiting, 'count' | 'failed'> = { count: null, failed: false }
const START = said
export const sayWaiting = (count: number | null, failed = false): void => { if (said.count !== count || said.failed !== failed) { said = { count, failed }; heard.forEach((f) => f()) } }
const subscribe = (f: () => void) => { heard.add(f); return () => { heard.delete(f) } }
/** With the review area on, the number and the sentence of today's home come from here. Off: on is false and nothing else is read. */
export function useWaiting(): Waiting {
  const on = useArea('review'), now = useSyncExternalStore(subscribe, () => said, () => START)
  return on ? { on, ...now } : { on, ...START }
}
