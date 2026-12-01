'use client'
import { usePathname } from 'next/navigation'
import { useMemo, type ReactNode } from 'react'
import { NOBODY, type Viewer } from '@/platform/access/viewer'
import type { Ports } from '@/platform/data/ports'
import { alone, makeDrafts, makePrefs, makeReport, noUpload, nothing, whyFrom } from '@/platform/data/small'
import texts from '@/platform/generated/why.brand.json'
import { SkipLink } from '@/platform/root/plain'
import { FpRoot } from '@/platform/root/root'
import { know } from '@/platform/state/verb'
import { BRAND_VERBS } from '@/platform/state/verbs.brand'
import { AREAS } from '@/platform/switches/areas'
import { screenAt } from '@/platform/switches/rules'
import { NO_MODULES } from './modules'

know(BRAND_VERBS)
/** Whoever holds the link. Nobody is asked who they are, so nothing here depends on it. */
const VISITOR: Viewer = { ...NOBODY, status: 'ready' }
/** A page without a person keeps nothing, looks nothing up and stores no file. What is typed stays in its tab. */
const PORTS: Ports = {
  peek: (kind, id) => nothing(`peek ${kind} ${id}`, null), search: () => nothing('search', []), people: () => nothing('people', []), records: () => nothing('records', []), labels: () => nothing('labels', []),
  views: null, drafts: makeDrafts(null), prefs: makePrefs(null, 'visitor'), memory: { get: () => null, set: () => undefined }, counts: () => nothing('counts', {}), why: whyFrom(texts), duty: null,
  upload: noUpload, files: null, here: alone, report: makeReport(null, noUpload), go: (href, o) => { if (o?.replace) window.location.replace(href); else window.location.assign(href) }, sheet: () => undefined, links: false,
}
/** The root of a page that is opened by a link with a token in it. No session is read and none is sent: the token is all the server goes by. */
export function PublicRoot({ children }: { children: ReactNode }) {
  const path = usePathname(), surface = useMemo(() => screenAt(AREAS, path)?.opts.surface ?? 'review', [path])
  return <FpRoot surface={surface} viewer={VISITOR} ports={PORTS} modules={NO_MODULES}><SkipLink />{children}</FpRoot>
}
