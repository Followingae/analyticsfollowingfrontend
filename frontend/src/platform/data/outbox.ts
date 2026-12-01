import type { Store } from '@/platform/bridge/store'

/** A Log entry or a comment written without a connection. Its key was made when it was written, so however often it is sent the server makes it once. by: whoever wrote it, on this device. */
export interface Waiting { idem: string; verb: 'newEntry' | 'comment'; path: `/${string}`; body: unknown; line: string; by: string; at: number; /** The server read it and would not have it. It stays, with the sentence, until its writer opens or discards it. */ refused: string | null }
export type Delivery = 'sent' | 'later' | { refused: string }
/** Kept per person, sent one after another in the order they were written: on "online", on focus, and when the app opens. One that cannot be sent now stops the rest. */
export class Outbox {
  private readonly store: Store<Waiting>
  private readonly by: string
  private readonly send: (w: Waiting) => Promise<Delivery>
  private list: readonly Waiting[] = []
  private running = false
  private heard = new Set<() => void>()
  constructor(store: Store<Waiting>, by: string, send: (w: Waiting) => Promise<Delivery>) { this.store = store; this.by = by; this.send = send }
  subscribe = (f: () => void): (() => void) => { this.heard.add(f); return () => { this.heard.delete(f) } }
  /** Oldest first. OfflineBanner says the number. */
  waiting = (): readonly Waiting[] => this.list
  private tell(next: readonly Waiting[]): void { this.list = next; this.heard.forEach((f) => f()) }
  async open(): Promise<void> { this.tell((await this.store.all()).filter((w) => w.by === this.by).sort((a, b) => a.at - b.at)); await this.flush() }
  /** False: it could not be written down, so the screen says "not sent" and keeps the text in its field. */
  async keep(w: Pick<Waiting, 'idem' | 'verb' | 'path' | 'body' | 'line'>): Promise<boolean> {
    const row: Waiting = { ...w, by: this.by, at: Date.now() + this.list.length / 1000, refused: null }
    try { await this.store.put(row) } catch { return false }
    this.tell([...this.list.filter((x) => x.idem !== w.idem), row])
    return true
  }
  async drop(idem: string): Promise<void> { await this.store.remove(idem); this.tell(this.list.filter((x) => x.idem !== idem)) }
  async flush(): Promise<void> {
    if (this.running) return
    this.running = true
    try {
      for (let next = this.list.find((w) => w.refused === null); next; next = this.list.find((w) => w.refused === null)) {
        const got = await this.send(next)
        if (got === 'later') return
        if (got === 'sent') await this.drop(next.idem)
        else { const row = { ...next, refused: got.refused }; await this.store.put(row); this.tell(this.list.map((x) => (x.idem === row.idem ? row : x))) }
      }
    } finally { this.running = false }
  }
}
