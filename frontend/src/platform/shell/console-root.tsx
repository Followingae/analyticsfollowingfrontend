'use client'
import { QueryClientProvider, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { NOBODY, useViewer, viewerOf } from '@/platform/access/viewer'
import * as api from '@/platform/api/platform/client'
import { useBell } from '@/platform/bridge/bell'
import { useKeepSession, useSession } from '@/platform/bridge/session'
import { recall, remember } from '@/platform/bridge/store'
import { asApiError } from '@/platform/data/http'
import { usePorts, type Ports } from '@/platform/data/ports'
import { key, makeClient } from '@/platform/data/query'
import { readyWhenDrawn, Vitals, watchVitals } from '@/platform/data/vitals'
import { ConsoleScope } from '@/platform/foundations/scope'
import { COMMANDS } from '@/platform/generated/commands'
import { PEEKS } from '@/platform/generated/peeks'
import { SCREENS } from '@/platform/generated/screens'
import { SHEETS } from '@/platform/generated/sheets'
import { loadGlyphs } from '@/platform/icons/glyph'
import { useAnnounce } from '@/platform/root/announce'
import { Boundary, PlainButton, PlainLink, PlainNotice, PlainWait, SignedOut, SkipLink } from '@/platform/root/plain'
import { FpRoot } from '@/platform/root/root'
import { know } from '@/platform/state/verb'
import { VERBS } from '@/platform/state/verbs'
import { AREAS } from '@/platform/switches/areas'
import { writeAreas } from '@/platform/switches/on'
import { PREVIEW, screenAt } from '@/platform/switches/rules'
import { SwitchSync } from '@/platform/switches/switch-sync'
import { LiveProvider } from './live-provider'
import type { Modules } from './modules'
import { idOf, isList, menuOf, opens, screenOf, type MenuItem } from './nav'
import { consolePorts } from './ports'

know(VERBS)
const MODULES: Modules = { sheets: SHEETS, peeks: PEEKS, commands: COMMANDS }
const ME_MS = 60_000, COUNTS_MS = 30_000, AWAY_MS = 60_000
const here = (): string => window.location.pathname + window.location.search

function Items({ items, onGo }: { items: readonly MenuItem[]; onGo: (href: string) => void }) {
  return (
    <ul className="flex flex-col">
      {items.map((i) => (
        <li key={i.id}>
          <PlainLink href={i.href} current={i.current} onGo={onGo}>{i.name}{i.count === null || i.count === 0 ? null : <span className="text-caption text-ink-2">{i.count}</span>}</PlainLink>
          {i.under.length > 0 ? <div className="ps-s4"><Items items={i.under} onGo={onGo} /></div> : null}
        </li>
      ))}
    </ul>
  )
}
interface ShellProps { path: string; /** The session ended after the page was drawn. */ ended: boolean; onSignOut: () => void; children: ReactNode }
/** Everything around a page of the console: the gate, the title, the menu and the bars as plain lists. It stands inside the root, so it reads the same viewer and ports as the page. */
function Shell({ path, ended, onSignOut, children }: ShellProps) {
  const viewer = useViewer(), { report, go } = usePorts(), qc = useQueryClient(), say = useAnnounce(), bell = useBell()
  const at = useMemo(() => screenAt(AREAS, path), [path]), page = at?.page ?? null, screen = page === null ? null : screenOf(SCREENS, page), frame = at?.opts.frame ?? 'shell', name = screen?.name ?? null
  const counts = useQuery({ queryKey: key.counts, queryFn: ({ signal }) => api.counts(signal), staleTime: 5_000, refetchInterval: COUNTS_MS })
  const menu = useMemo(() => menuOf(SCREENS, AREAS, viewer, counts.data?.data ?? {}, path), [viewer, counts.data, path])
  const [vitals] = useState(() => new Vitals()), first = useRef(true)
  useEffect(() => watchVitals(vitals, qc, (rows) => { void api.timings(rows) }), [vitals, qc])
  useEffect(() => {
    if (page === null || at === null) return
    vitals.stand(screen?.id ?? idOf(page), isList(at.template), performance.now())
    return readyWhenDrawn(vitals, qc)
  }, [vitals, qc, page, at, screen])
  useEffect(() => { document.title = name === null ? 'Following' : `${name} | Following` }, [name, path])
  useEffect(() => { if (first.current) { first.current = false; return } if (name !== null) say(name) }, [page, name, say])
  // What an old link carried is translated once, before the page asks for anything.
  const [settled, setSettled] = useState<string | null>(null)
  useLayoutEffect(() => {
    const now = page ?? path
    if (settled === now) return
    const to = screen?.old?.(new URLSearchParams(window.location.search), window.location.hash) ?? null
    if (to !== null && to !== here() + window.location.hash) window.history.replaceState(null, '', to)
    setSettled(now)
  }, [screen, page, path, settled])
  const allowed = screen === null || opens(screen, viewer)
  const body = (
    <Boundary of={page ?? path} onBroken={(line) => report({ what: 'draw', detail: line })}>
      {!allowed ? <PlainNotice title="Not part of your role" line="This page belongs to another part of the team." /> : settled === (page ?? path) ? children : null}
    </Boundary>
  )
  const closing = ended ? <SignedOut onSignIn={() => { window.open('/login', '_blank', 'noopener') }} /> : null
  if (frame === 'bare' || frame === 'wall' || frame === 'room') return <>{body}{closing}</>
  if (frame === 'focus') {
    return (
      <div className="flex min-h-dvh flex-col">
        <SkipLink />
        <header className="flex min-h-topbar items-center gap-s4 border-b border-line px-inset-page"><PlainButton onPress={() => window.history.back()}>Back</PlainButton>{name === null ? null : <p className="text-label text-ink-2">{name}</p>}</header>
        <div className="min-w-0 flex-1">{body}</div>
        {closing}
      </div>
    )
  }
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <header className="flex min-h-topbar flex-wrap items-center justify-between gap-s4 border-b border-line px-inset-page">
        <p className="text-label text-ink">{name ?? 'Following'}</p>
        <div className="flex flex-wrap items-center gap-s4">
          {bell.unread > 0 ? <p className="text-small text-ink-2">{bell.unread === 1 ? '1 unread alert' : `${bell.unread} unread alerts`}</p> : null}
          <p className="text-small text-ink-2">{viewer.name}</p>
          <PlainButton onPress={onSignOut}>Sign out</PlainButton>
        </div>
      </header>
      <div className="flex flex-1 flex-wrap">
        {menu.length === 0 ? null : (
          <nav aria-label="Menu" className="flex shrink-0 flex-col gap-s4 border-e border-line p-inset-panel">
            {menu.map((g) => <section key={g.key} aria-label={g.name} className="flex flex-col gap-s1"><h2 className="px-s3 text-caption text-ink-3">{g.name}</h2><Items items={g.items} onGo={go} /></section>)}
          </nav>
        )}
        <div className="min-w-0 flex-1">{body}</div>
      </div>
      {closing}
    </div>
  )
}
/** Who this is, asked once per tab, and nothing of a page before the answer. A person who is signed out goes to the login and comes back to this address;
 *  a person who is not of the team goes home; a server that does not know the platform yet sends the tab back to today's screen at the same address. */
function Door({ client, children }: { client: QueryClient; children: ReactNode }) {
  const session = useSession(), router = useRouter(), path = usePathname(), [answered, setAnswered] = useState(false)
  const team = session.home.startsWith('/work'), signedIn = session.status === 'in'
  useKeepSession()
  const me = useQuery({ queryKey: key.viewer, queryFn: ({ signal }) => api.me(signal), enabled: answered || (signedIn && team), staleTime: ME_MS, refetchOnWindowFocus: true })
  const { data, error, refetch } = me, failed = error === null ? null : asApiError(error)
  useEffect(() => { if (data !== undefined) setAnswered(true) }, [data])
  // Today's own session said it is over: the server is asked, and only its answer ends the page.
  useEffect(() => { if (answered && session.status === 'out') void refetch() }, [answered, session.status, refetch])
  const out = !answered && (session.status === 'out' || failed?.kind === 'signed-out'), elsewhere = !answered && signedIn && !team, away = !answered && failed !== null && api.isAway(failed)
  const [stays, setStays] = useState(false)
  useEffect(() => {
    if (out) window.location.replace(`/login?next=${encodeURIComponent(here())}`)
    else if (elsewhere) window.location.replace(session.home)
    else if (away) {
      // Once: a second time within the minute would be a circle between the two worlds, so the page says what is the matter instead.
      const last = Number(recall('away') ?? 0), again = PREVIEW !== null || Date.now() - last < AWAY_MS
      if (!again && writeAreas([], new Set()).length > 0) { remember('away', String(Date.now())); window.location.reload() } else setStays(true)
    }
  }, [out, elsewhere, away, session.home])
  const viewer = useMemo(() => (data === undefined ? NOBODY : viewerOf(data.data)), [data])
  const go = useCallback<Ports['go']>((href, o) => { if (o?.replace) router.replace(href); else router.push(href) }, [router])
  const ports = useMemo(() => consolePorts({ who: viewer.id, go }), [viewer.id, go])
  useEffect(() => { if (viewer.status === 'ready') void ports.prefs.load() }, [ports, viewer.status])
  useEffect(() => { void loadGlyphs() }, [])
  if (data === undefined) {
    const said = stays ? <PlainNotice title="Not switched on yet" line="This screen is not available yet."><PlainLink href={session.home}>Open the home page</PlainLink></PlainNotice>
      : failed !== null && !out && !away ? <PlainNotice title="The page could not be loaded" line={failed.message}><PlainButton onPress={() => { void refetch() }}>Try again</PlainButton></PlainNotice>
      : <PlainWait />
    return <ConsoleScope>{said}</ConsoleScope>
  }
  return (
    <FpRoot surface="console" viewer={viewer} ports={ports} modules={MODULES} client={client}>
      <LiveProvider>
        <SwitchSync />
        <Shell path={path} ended={failed?.kind === 'signed-out'} onSignOut={() => session.signOut()}>{children}</Shell>
      </LiveProvider>
    </FpRoot>
  )
}
/** The root of every page of the console. Today's route guard, its access hook and its command palette are not mounted here. */
export function ConsoleRoot({ children }: { children: ReactNode }) {
  const [client] = useState(makeClient)
  return <QueryClientProvider client={client}><Door client={client}>{children}</Door></QueryClientProvider>
}
