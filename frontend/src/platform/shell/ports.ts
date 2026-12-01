'use client'
import * as act from '@/platform/api/platform/actions'
import * as api from '@/platform/api/platform/client'
import * as read from '@/platform/api/platform/hooks'
import { call } from '@/platform/data/http'
import type { Ports } from '@/platform/data/ports'
import { makeDrafts, makeFiles, makeMemory, makePrefs, makeReport, makeUpload, whyFrom, type PrefsStore } from '@/platform/data/small'
import texts from '@/platform/generated/why.json'
import type { EntityRef } from '@/platform/lib/entity'

const NOBODY: readonly EntityRef[] = [], EVERY_MS = 20_000
const place = (at: Pick<EntityRef, 'kind' | 'id'>): string => `${at.kind}:${at.id}`
const same = (a: readonly EntityRef[], b: readonly EntityRef[]): boolean => a.length === b.length && a.every((x, i) => x.id === b[i]?.id && x.name === b[i]?.name)
/** Who else has a record open. A header that draws faces asks while it stands; a record nobody asks about any more is forgotten.
 *  Said every 20 seconds while the tab is seen, and never while it is not. A record the server will not answer for shows nobody. */
export function makeHere(): Ports['here'] {
  const heard = new Set<() => void>(), seen = new Map<string, readonly EntityRef[]>(), asked = new Map<string, Pick<EntityRef, 'kind' | 'id'>>()
  let timer = 0, soon = 0, stop = new AbortController()
  const tell = async (): Promise<void> => {
    if (document.visibilityState !== 'visible' || asked.size === 0) return
    const now = [...asked.values()], signal = stop.signal
    asked.clear()
    await Promise.all(now.map(async (at) => {
      const key = place(at), before = seen.get(key) ?? NOBODY
      try {
        const next = (await api.here(at.kind, at.id, signal)).data.people.map((p): EntityRef => ({ kind: 'person', id: p.id, name: p.name, image: p.image ?? null }))
        seen.set(key, same(before, next) ? before : next)
      } catch { seen.set(key, NOBODY) /* Nobody is drawn, which is better than somebody who may have left. */ }
    }))
    if (signal.aborted) return
    for (const key of [...seen.keys()]) if (!now.some((at) => place(at) === key)) seen.delete(key)
    // Every header that is still drawn asks again now, and that is what keeps its record on the list.
    heard.forEach((f) => f())
  }
  const first = () => { if (soon === 0) soon = window.setTimeout(() => { soon = 0; void tell() }, 0) }
  return {
    people: (at) => { const key = place(at); if (!asked.has(key)) { asked.set(key, { kind: at.kind, id: at.id }); if (!seen.has(key) && heard.size > 0) first() } return seen.get(key) ?? NOBODY },
    subscribe: (f) => {
      if (heard.size === 0) { stop = new AbortController(); timer = window.setInterval(() => { void tell() }, EVERY_MS); first() }
      heard.add(f)
      return () => {
        heard.delete(f)
        if (heard.size > 0) return
        window.clearInterval(timer); window.clearTimeout(soon); soon = 0
        stop.abort(); seen.clear(); asked.clear()
      }
    },
  }
}
export type ConsolePorts = Ports & { prefs: PrefsStore }
/** Everything a component of the console needs from outside, over the platform's own addresses. One per signed-in person and tab.
 *  go: another page, through the router of the shell. sheet: answered by the root, which holds the host. duty: with the inbox, which owns it. */
export function consolePorts(o: { who: string; go: Ports['go'] }): ConsolePorts {
  const upload = makeUpload(call)
  return {
    peek: read.peek, search: read.search, people: read.people, records: read.records, labels: read.labels,
    views: { list: read.views, save: act.saveView, share: act.shareView, remove: act.removeView },
    drafts: makeDrafts(call), prefs: makePrefs(call, o.who), memory: makeMemory(o.who), counts: () => read.counts, why: whyFrom(texts),
    duty: null, upload, files: makeFiles(call), here: makeHere(), report: makeReport(call, upload), go: o.go, sheet: () => undefined, links: true,
  }
}
