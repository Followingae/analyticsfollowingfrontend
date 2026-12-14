/**
 * Account Intelligence "Since your last read". GET /ss/account/since.
 * The latest stored report against the one before; state 'first' when there is only one.
 * FIXTURE ONLY below (preview harness / ?fixtures=1). ?since=first shows the first-read state.
 * (Competitors and Mentions use ssSinceRead.ts, not this file.)
 */
import { fixturesOn, ssRaw } from './ssApi'

export interface SinceItem { key: string; value: string; label: string; up: boolean | null; changed?: boolean; detail?: string | null }
export interface SinceMove { key: string; module: 'match' | 'planner' | 'briefs'; title: string | null; done: boolean }
export interface Since {
  state: 'none' | 'first' | 'diff'; cadence?: 'daily' | 'weekly' | 'monthly'; read_at?: string; next_read_at?: string
  prev_read_at?: string; posts?: number; items?: SinceItem[]; moves?: SinceMove[]
}

const MOVES: SinceMove[] = [
  { key: 'rebook', module: 'match', title: 'Rebook 2 creators who beat your average', done: true },
  { key: 'plan_format', module: 'planner', title: 'Post more reels, around lunch', done: false },
  { key: 'brief_hooks', module: 'briefs', title: 'Brief creators on the hooks that win', done: false },
]

/** FIXTURE ONLY. */
function fixture(): Since {
  const state = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('since') : null
  const base = { cadence: 'monthly' as const, read_at: '2026-12-11T05:43:00+04:00', next_read_at: '2027-01-10T05:43:00+04:00', moves: MOVES }
  if (state === 'first') return { ...base, state: 'first', posts: 60, moves: MOVES.map((m) => ({ ...m, done: false })) }
  return {
    ...base, state: 'diff', prev_read_at: '2026-11-11T05:40:00+04:00',
    items: [
      { key: 'engagement', value: '+0.04pt', label: 'Engagement', up: true },
      { key: 'reach', value: '+14%', label: 'Typical views', up: true },
      { key: 'posts', value: '23', label: 'New posts', up: null },
      { key: 'format', value: 'Reels', label: 'New best format', up: null, changed: true },
      { key: 'time', value: 'Tue 13:00', label: 'Best time', up: null, changed: false },
      { key: 'collabs', value: '2', label: 'New collabs', up: null, detail: '@hussainbinzayed +241%' },
    ],
  }
}

export const ssSince = {
  get: async (): Promise<Since> => (fixturesOn() ? fixture() : ((await ssRaw('/ss/account/since')) as Since)),
}
