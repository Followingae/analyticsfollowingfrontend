'use client'
import { QueryClientProvider, useQuery, type QueryClient } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { NOBODY, viewerOf } from '@/platform/access/viewer'
import * as api from '@/platform/api/brand/platform/client'
import { useKeepSession, useSession } from '@/platform/bridge/session'
import { BrandFrame, MerchantFrame } from '@/platform/bridge/shells'
import { asApiError, brandCall } from '@/platform/data/http'
import type { Ports } from '@/platform/data/ports'
import { key, makeClient } from '@/platform/data/query'
import { alone, makeDrafts, makeFiles, makeMemory, makePrefs, makeReport, makeUpload, nothing, whyFrom } from '@/platform/data/small'
import { IslandScope } from '@/platform/foundations/scope'
import texts from '@/platform/generated/why.brand.json'
import { PlainButton, PlainNotice, SignedOut, SkipLink } from '@/platform/root/plain'
import { FpRoot } from '@/platform/root/root'
import { know } from '@/platform/state/verb'
import { BRAND_VERBS } from '@/platform/state/verbs.brand'
import { AREAS } from '@/platform/switches/areas'
import { writeAreas } from '@/platform/switches/on'
import { PREVIEW, screenAt, type Area } from '@/platform/switches/rules'
import { NO_MODULES } from './modules'

know(BRAND_VERBS)
const READY = new Set(AREAS.filter((a) => a.ready).map((a) => a.key))
const full = (at: string): string => (at.startsWith('=') ? at.slice(1) : `/work${at}`)
/** Where a person without the area goes: the fallback of the address they opened, with the ids that address carried. */
export function fallbackAt(area: Area, page: string, fallback: string | undefined, path: string): string {
  const parts = path.split('/')
  for (const [at, p] of area.screens) {
    const want = full(at).replace(/\([^)]*\)/g, '').split('/')
    if (p !== page || want.length !== parts.length || !want.every((w, i) => w.startsWith(':') || w === parts[i])) continue
    return full(fallback ?? '=/dashboard').replace(/:(\w+)/g, (all, name: string) => { const i = want.indexOf(`:${name}`); return i < 0 ? all : parts[i] ?? all })
  }
  return '/dashboard'
}
/** The few things a client's page has from outside. Nothing of the team can be looked up, opened or peeked at from here. */
function brandPorts(o: { who: string; go: Ports['go'] }): Ports {
  const upload = makeUpload(brandCall)
  return {
    peek: (kind, id) => nothing(`peek ${kind} ${id}`, null), search: () => nothing('search', []), people: () => nothing('people', []), records: () => nothing('records', []), labels: () => nothing('labels', []),
    views: null, drafts: makeDrafts(brandCall), prefs: makePrefs(null, o.who), memory: makeMemory(o.who), counts: () => nothing('counts', {}), why: whyFrom(texts), duty: null,
    upload, files: makeFiles(brandCall), here: alone, report: makeReport(brandCall, upload), go: o.go, sheet: () => undefined, links: false,
  }
}
/** A client's own pages. The server is asked who this is and which areas their brand has before anything is drawn: a link in an email is opened on a new device,
 *  where no cookie says so yet. A view-only login, and anybody without the area, goes to the page that stood at this address before. */
function Door({ client, children }: { client: QueryClient; children: ReactNode }) {
  const session = useSession(), router = useRouter(), path = usePathname(), [answered, setAnswered] = useState(false), signedIn = session.status === 'in'
  useKeepSession()
  const at = useMemo(() => screenAt(AREAS, path), [path])
  const me = useQuery({ queryKey: key.viewer, queryFn: ({ signal }) => api.me(signal), enabled: answered || signedIn, staleTime: 60_000 })
  const areas = useQuery({ queryKey: ['fp', 'areas'], queryFn: ({ signal }) => api.areas(signal), enabled: (answered || signedIn) && PREVIEW === null, staleTime: 60_000 })
  const failed = me.error === null ? null : asApiError(me.error), on = PREVIEW ?? areas.data?.data ?? null, { refetch } = me
  useEffect(() => { if (me.data !== undefined) setAnswered(true) }, [me.data])
  useEffect(() => { if (answered && session.status === 'out') void refetch() }, [answered, session.status, refetch])
  useEffect(() => { if (on !== null) writeAreas(on, READY) }, [on])
  const viewer = useMemo(() => (me.data === undefined ? NOBODY : viewerOf(me.data.data)), [me.data])
  const out = !answered && (session.status === 'out' || failed?.kind === 'signed-out')
  // Not a client, a login that may only look, a server that does not know the platform yet, or a brand without this area.
  const none = at === null || (!answered && me.error !== null && api.isAway(me.error)) || (me.data !== undefined && viewer.viewOnly) || (areas.error !== null && api.isAway(areas.error)) || (on !== null && !on.includes(at.area.key))
  const leave = out ? 'login' : none ? (at === null ? '/dashboard' : fallbackAt(at.area, at.page, at.opts.fallback, path)) : null, gone = at?.area.key ?? null
  useEffect(() => {
    if (leave === null) return
    // The cookie must not send them straight back here: the area they do not have is taken out of it first.
    if (leave !== 'login') writeAreas((on ?? []).filter((k) => k !== gone), READY)
    window.location.replace(leave === 'login' ? `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}` : leave)
  }, [leave, on, gone])
  const go = useCallback<Ports['go']>((href, o) => { if (o?.replace) router.replace(href); else router.push(href) }, [router])
  const ports = useMemo(() => brandPorts({ who: viewer.id, go }), [viewer.id, go])
  if (leave !== null || at === null) return null
  if (me.data === undefined || on === null) {
    const broke = failed ?? (areas.error === null ? null : asApiError(areas.error))
    // Nothing is drawn while the answer is on its way: the page that stood here before had nothing either.
    return broke === null ? null : <IslandScope surface="review"><PlainNotice title="The page could not be loaded" line={broke.message}><PlainButton onPress={() => { void me.refetch(); void areas.refetch() }}>Try again</PlainButton></PlainNotice></IslandScope>
  }
  const room = at.opts.frame === 'room', ended = failed?.kind === 'signed-out' ? <SignedOut onSignIn={() => { window.open('/login', '_blank', 'noopener') }} /> : null
  const page = <FpRoot surface={at.opts.surface ?? 'review'} viewer={viewer} ports={ports} modules={NO_MODULES} client={client}>{room ? <SkipLink /> : null}{children}{ended}</FpRoot>
  if (room) return page
  return viewer.role === 'merchant' ? <MerchantFrame>{page}</MerchantFrame> : <BrandFrame>{page}</BrandFrame>
}
/** The root of every page of a client. Its html element is never marked: the page is an island inside today's shell, or alone in a room. */
export function BrandRoot({ children }: { children: ReactNode }) {
  const [client] = useState(makeClient)
  return <QueryClientProvider client={client}><Door client={client}>{children}</Door></QueryClientProvider>
}
