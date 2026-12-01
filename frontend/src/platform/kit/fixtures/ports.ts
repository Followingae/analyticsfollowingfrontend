import * as act from '@/platform/api/platform/actions'
import * as read from '@/platform/api/platform/hooks'
import { call } from '@/platform/data/http'
import type { Draft, Ports, Prefs } from '@/platform/data/ports'
import { alone, makeFiles, noUpload, PREFS, whyFrom } from '@/platform/data/small'
import texts from '@/platform/generated/why.json'

declare global { interface Window { fpWent?: string[]; fpSheets?: { name: string; props: Readonly<Record<string, unknown>> | undefined }[]; fpReported?: string[] } }
/** What a story is drawn with. Everything the server would answer goes through the real reads and actions, so a story's answers are held against
 *  the real schemas. What a browser would keep is kept in this page only, so two runs of one story are the same run. */
function storyPorts(): Ports {
  const drafts = new Map<string, Draft>(), memory = new Map<string, string>(), heard = new Set<() => void>()
  let prefs: Prefs = PREFS
  return {
    peek: read.peek, search: read.search, people: read.people, records: read.records, labels: read.labels,
    views: { list: read.views, save: act.saveView, share: act.shareView, remove: act.removeView },
    drafts: { read: async (place) => drafts.get(place) ?? null, write: (place, d) => { drafts.set(place, d) }, drop: (place) => { drafts.delete(place) } },
    prefs: { now: () => prefs, subscribe: (f) => { heard.add(f); return () => { heard.delete(f) } }, set: (p) => { prefs = { ...prefs, ...p }; heard.forEach((f) => f()) } },
    memory: { get: (screen) => memory.get(screen) ?? null, set: (screen, query) => { memory.set(screen, query) } },
    counts: () => read.counts, why: whyFrom(texts), duty: null, upload: noUpload, files: makeFiles(call), here: alone,
    // A test reads what a story asked for from the window: where it went, what it opened, what it reported.
    report: (e) => { (window.fpReported ??= []).push(`${e.what} ${e.detail}`) },
    go: (href) => { (window.fpWent ??= []).push(href) },
    sheet: (name, props) => { (window.fpSheets ??= []).push({ name, props }) },
    links: true,
  }
}
export const PORTS: Ports = storyPorts()
