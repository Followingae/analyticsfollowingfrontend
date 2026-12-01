import type { QueryClient } from '@tanstack/react-query'

/** How fast the screens were for the people who used them: a screen's id, a kind and a number, and nothing a person typed, opened or is. */
export interface Timing { screen: string; kind: 'list' | 'other' | 'open'; p75_ms: number; n: number }
/** The browser reports a press only from here on, so every press that it did not report was at most this slow. */
export const FROM_MS = 40
const MOST = 500, ROWS = 60, CLICK_MS = 10_000
export const p75 = (ms: readonly number[]): number => [...ms].sort((a, b) => a - b)[Math.max(0, Math.ceil(ms.length * 0.75) - 1)] ?? 0
interface Row { screen: string; kind: Timing['kind']; slow: number[]; all: number }
export class Vitals {
  private at: { screen: string; kind: 'list' | 'other' } | null = null
  private rows = new Map<string, Row>()
  private clicked: number | null = null
  private opening: number | null = null
  private of(screen: string, kind: Timing['kind']): Row {
    const k = `${screen} ${kind}`, row = this.rows.get(k) ?? { screen, kind, slow: [], all: 0 }
    this.rows.set(k, row)
    return row
  }
  click(now: number): void { this.clicked = now }
  /** A page has been opened. Only one that a press led to is timed. */
  stand(screen: string, list: boolean, now: number): void {
    this.opening = this.clicked !== null && now - this.clicked < CLICK_MS && this.at?.screen !== screen ? this.clicked : null
    this.clicked = null
    this.at = { screen, kind: list ? 'list' : 'other' }
  }
  /** Its first read is on the screen. Later ones are not asked about. */
  ready(now: number): void {
    if (this.at === null || this.opening === null) return
    const row = this.of(this.at.screen, 'open')
    row.all += 1
    if (row.slow.length < MOST) row.slow.push(now - this.opening)
    this.opening = null
  }
  press(): void { if (this.at) this.of(this.at.screen, this.at.kind).all += 1 }
  /** A press the browser reported, because it took longer. */
  slow(ms: number): void { const row = this.at && this.of(this.at.screen, this.at.kind); if (row && row.slow.length < MOST) row.slow.push(ms) }
  /** Everything since the last batch, and then nothing is remembered. */
  batch(): Timing[] {
    const out = [...this.rows.values()].map(({ screen, kind, slow, all }): Timing => {
      const quick = Math.max(0, all - slow.length), n = quick + slow.length, place = Math.ceil(n * 0.75) - quick
      return { screen, kind, n, p75_ms: Math.round(place <= 0 ? FROM_MS : [...slow].sort((a, b) => a - b)[place - 1] ?? FROM_MS) }
    })
    this.rows.clear()
    return out.slice(0, ROWS)
  }
}
const measures = (type: string): boolean => typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes.includes(type)
/** Listens while the root stands. The batch goes out when the tab is hidden, the last thing every browser still tells a page. */
export function watchVitals(v: Vitals, qc: QueryClient, send: (rows: readonly Timing[]) => void): () => void {
  const off: (() => void)[] = [], on = (name: string, f: () => void) => { document.addEventListener(name, f, true); off.push(() => document.removeEventListener(name, f, true)) }
  if (measures('event')) {
    const seen = new PerformanceObserver((list) => {
      // One press is several events. The longest of them is what the person waited for.
      const worst = new Map<number, number>()
      for (const e of list.getEntries()) { const id = (e as PerformanceEntry & { interactionId?: number }).interactionId ?? 0; if (id !== 0 && e.duration > (worst.get(id) ?? 0)) worst.set(id, e.duration) }
      for (const ms of worst.values()) v.slow(ms)
    })
    seen.observe({ type: 'event', durationThreshold: FROM_MS } as PerformanceObserverInit)
    off.push(() => seen.disconnect())
  }
  on('click', () => { v.click(performance.now()); v.press() })
  on('keydown', () => v.press())
  on('visibilitychange', () => { if (document.visibilityState !== 'hidden') return; const rows = v.batch(); if (rows.length) send(rows) })
  off.push(qc.getQueryCache().subscribe((e) => { if (e.type === 'updated' && e.action.type === 'success' && e.query.getObserversCount() > 0) v.ready(performance.now()) }))
  return () => { for (const f of off) f() }
}
/** Reads of the shell itself. They say nothing about the page inside it. */
const SHELL: ReadonlySet<unknown> = new Set(['viewer', 'counts', 'areas'])
/** What was warm is there before anything is asked, so the page is ready as soon as it is drawn. */
export function readyWhenDrawn(v: Vitals, qc: QueryClient): () => void {
  const frame = requestAnimationFrame(() => { if (qc.getQueryCache().getAll().some((q) => q.state.data !== undefined && q.getObserversCount() > 0 && !SHELL.has(q.queryKey[1]))) v.ready(performance.now()) })
  return () => cancelAnimationFrame(frame)
}
