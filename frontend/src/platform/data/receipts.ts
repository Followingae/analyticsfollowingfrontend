/** What has just happened and what can still be taken back. One store per root, above the screens, so it outlives the one that filled it.
 *  The undo stack outlives the toast: Ctrl+Z works until the server's own window closes, five minutes at most. Time is counted from the answer. */
export interface Receipt {
  id: number
  line: string
  tone: 'good' | 'neutral' | 'bad'
  /** How long it is shown. 0: until it is answered. */
  ms: number
  act: { label: 'Undo' | 'Try again' | 'Open'; run: () => Promise<void> } | null
  state: 'shown' | 'busy' | 'undone' | 'failed' | 'gone'
  /** After this the act is neither drawn nor run. */
  until: number
  /** Why the act failed, in the words it failed with. Drawn with Try again. */
  error: string | null
  held?: true
}
export interface Held { line: string; ms: number; commit: (keepalive: boolean) => Promise<void>; cancel: () => void }
const SIX = 6000, KEEP = 5 * 60_000
export class Receipts {
  private readonly now: () => number
  private list: Receipt[] = []
  private held: { id: number; h: Held; timer: ReturnType<typeof setTimeout> }[] = []
  private seq = 0
  private snap: readonly Receipt[] = []
  private heard = new Set<() => void>()
  constructor(now: () => number = () => performance.now()) { this.now = now }
  subscribe = (f: () => void): (() => void) => { this.heard.add(f); return () => { this.heard.delete(f) } }
  /** Newest last, at most three drawn. */
  shown = (): readonly Receipt[] => this.snap
  /** May its act still be pressed? Asked when it is drawn and when it is pressed. */
  open = (r: Receipt): boolean => r.act !== null && this.now() < r.until && (r.state === 'shown' || r.state === 'gone' || r.state === 'failed')
  private tell(): void { this.snap = this.list.filter((r) => r.state !== 'gone').slice(-3); this.heard.forEach((f) => f()) }
  private set(id: number, p: Partial<Receipt>): void { this.list = this.list.map((r) => (r.id === id ? { ...r, ...p } : r)); this.tell() }
  private add(r: Pick<Receipt, 'line' | 'tone' | 'ms' | 'act' | 'held'>, keep = KEEP): number {
    const id = ++this.seq, t = this.now()
    this.list = [...this.list.filter((x) => t < x.until), { ...r, id, state: 'shown', error: null, until: r.ms === 0 ? Infinity : t + keep }]
    this.tell()
    return id
  }
  /** windowMs: how long the server still lets it be undone. scheduled: it has not been carried out yet, so the toast stays exactly that long. */
  done(line: string, undo?: () => Promise<void>, o: { windowMs?: number; scheduled?: boolean } = {}): number {
    const window = Math.max(0, Math.min(o.windowMs ?? KEEP, KEEP))
    return this.add({ line, tone: 'good', ms: o.scheduled ? window : SIX, act: undo && window > 0 ? { label: 'Undo', run: undo } : null }, window)
  }
  /** Stored for approval: not done and not an error. */
  submitted(line: string, open?: () => Promise<void>): number { return this.add({ line, tone: 'neutral', ms: SIX, act: open ? { label: 'Open', run: open } : null }) }
  /** Said, with nothing to take back: "Saved on this device. It logs when you are back". */
  said(line: string): number { return this.add({ line, tone: 'neutral', ms: SIX, act: null }) }
  /** The one error a receipt may carry: the write failed after its screen was left. Stays until it is answered. */
  lost(line: string, retry: () => Promise<void>): number { return this.add({ line, tone: 'bad', ms: 0, act: { label: 'Try again', run: retry } }) }
  /** Only for an endpoint of today that cannot hold a decision itself: it hears nothing until this passes. At most two wait; a third sends the first. */
  hold(h: Held): number {
    const oldest = this.held[0]
    if (this.held.length >= 2 && oldest) this.send(oldest.id, false)
    const id = this.add({ line: h.line, tone: 'good', ms: h.ms, held: true, act: { label: 'Undo', run: async () => { if (this.leave(id)) h.cancel() } } }, h.ms)
    this.held.push({ id, h, timer: setTimeout(() => this.send(id, false), h.ms) })
    return id
  }
  private leave(id: number): Held | null {
    const i = this.held.findIndex((x) => x.id === id), hit = i < 0 ? undefined : this.held.splice(i, 1)[0]
    if (!hit) return null
    clearTimeout(hit.timer)
    this.set(id, { state: 'gone' })
    return hit.h
  }
  private send(id: number, keepalive: boolean): void { const h = this.leave(id); if (h) void h.commit(keepalive) }
  /** Root: on pagehide and on visibilitychange to hidden. A phone may never say more than "hidden". */
  flush(): void { for (const { id } of [...this.held]) this.send(id, true) }
  /** The toast has had its time; the change can still be undone with Ctrl+Z. */
  hide(id: number): void { const r = this.list.find((x) => x.id === id); if (r && r.state !== 'busy') this.set(id, { state: 'gone' }) }
  /** Ctrl+Z: the newest change that can be undone and has not been. */
  last(): Receipt | null { return [...this.list].reverse().find((r) => r.act?.label === 'Undo' && this.open(r) && (!r.held || this.held.some((h) => h.id === r.id))) ?? null }
  async press(id: number): Promise<boolean> {
    const r = this.list.find((x) => x.id === id)
    if (!r?.act || !this.open(r)) return false
    this.set(id, { state: 'busy', error: null })
    try {
      await r.act.run()
      this.set(id, { state: r.act.label === 'Undo' ? 'undone' : 'gone' })
      return true
    } catch (e) {
      this.set(id, { state: 'failed', error: e instanceof Error ? e.message : 'That did not work.' })
      return false
    }
  }
}
