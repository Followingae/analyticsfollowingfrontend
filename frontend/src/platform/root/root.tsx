'use client'
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { grantOf, MoneyAsked, MoneyGround, useViewer, ViewerProvider, type Viewer } from '@/platform/access/viewer'
import { ToastRegion } from '@/platform/core/feedback/toast'
import { ConfirmHost, createConfirms } from '@/platform/core/overlays/confirm'
import { PeekHost } from '@/platform/core/overlays/peek'
import { createSheets, SheetHost, type Sheets } from '@/platform/core/overlays/record-sheet'
import { TooltipProvider } from '@/platform/core/overlays/tooltip'
import { ActHostContext, type ActHost } from '@/platform/data/act'
import { onDrift } from '@/platform/data/http'
import { openOutbox, OutboxContext } from '@/platform/data/kept'
import type { Outbox } from '@/platform/data/outbox'
import { PortsProvider, usePorts, type Ports } from '@/platform/data/ports'
import { makeClient } from '@/platform/data/query'
import { Receipts } from '@/platform/data/receipts'
import { ConsoleScope, IslandScope, type Look, type Surface } from '@/platform/foundations/scope'
import { hrefOf } from '@/platform/lib/entity'
import { KeysProvider, useKeys } from '@/platform/lib/keys'
import { NowProvider } from '@/platform/lib/now'
import type { At } from '@/platform/lib/time.pure'
import { NO_MODULES, type Modules } from '@/platform/shell/modules'
import { LiveRegion, makeAnnouncer, AnnounceContext } from './announce'

interface DataProps { viewer: Viewer; ports: Ports; /** The one the shell has read the person with. Left out: a client of its own. */ client?: QueryClient | undefined; /** The Kit only: a clock that stands still. Left out: the device's, read once a minute. */ now?: At | undefined; children: ReactNode }
const SheetsHere = (): Sheets => createSheets()
/** Who is reading, what they can ask for, and where answers are kept. A slot stands in this alone until it has something to show. */
export function RootData({ viewer, ports, client, now, children }: DataProps) {
  const [own] = useState(makeClient)
  return <QueryClientProvider client={client ?? own}><ViewerProvider viewer={viewer}><PortsProvider value={ports}><NowProvider at={now}><MoneyGround>{children}</MoneyGround></NowProvider></PortsProvider></ViewerProvider></QueryClientProvider>
}
/** Entries written without a connection, for whoever is signed in here. They go out in order when it is back, when the tab is looked at, and when the app opens. */
function useOutboxOf(who: string | null): Outbox | null {
  const [box, setBox] = useState<Outbox | null>(null)
  useEffect(() => {
    if (who === null) return
    let mine: Outbox | null = null, gone = false
    const go = () => { void mine?.flush() }
    const start = async () => {
      const box = await openOutbox(who)
      if (box === null || gone) return
      mine = box
      setBox(box)
      await box.open()
    }
    start().catch(() => { if (!gone) setBox(null) /* A device that cannot be read keeps nothing, and says so when it is asked to. */ })
    window.addEventListener('online', go)
    window.addEventListener('focus', go)
    return () => { gone = true; setBox(null); window.removeEventListener('online', go); window.removeEventListener('focus', go) }
  }, [who])
  return box
}
/** One store of receipts per root. What still waits in it goes out when the page does. */
function useReceipts(): Receipts {
  const [receipts] = useState(() => new Receipts())
  useEffect(() => {
    const leave = () => receipts.flush(), hide = () => { if (document.visibilityState === 'hidden') receipts.flush() }
    window.addEventListener('pagehide', leave)
    document.addEventListener('visibilitychange', hide)
    return () => { window.removeEventListener('pagehide', leave); document.removeEventListener('visibilitychange', hide); receipts.flush() }
  }, [receipts])
  return receipts
}
/** Ctrl+Z takes back the newest change that can still be taken back, and is the browser's own where there is none. */
function UndoKey({ receipts }: { receipts: Receipts }) {
  useKeys('global', [{ keys: 'Ctrl+z', label: 'Undo the newest change', run: () => { const r = receipts.last(); if (r === null) return false; void receipts.press(r.id); return true } }])
  return null
}
interface GroundProps { surface: Surface; /** The Kit only. Left out: what the person chose. */ look?: Look | undefined; modules?: Modules | undefined; /** The place in the page's own grid, for a slot and nothing else. */ className?: string | undefined; children: ReactNode }
/** The ground and every host, once each, inside RootData. */
export function RootGround({ surface, look, modules = NO_MODULES, className = '', children }: GroundProps) {
  const viewer = useViewer(), outer = usePorts(), prefs = useSyncExternalStore(outer.prefs.subscribe, outer.prefs.now, outer.prefs.now), { report, go } = outer
  const receipts = useReceipts(), [confirms] = useState(createConfirms), [sheets] = useState(SheetsHere), [announcer] = useState(makeAnnouncer)
  const ports = useMemo<Ports>(() => ({ ...outer, sheet: sheets.open }), [outer, sheets]), team = surface === 'console'
  const box = useOutboxOf(team && viewer.status === 'ready' && !viewer.viewOnly && viewer.id !== '' ? viewer.id : null)
  useEffect(() => onDrift((detail) => report({ what: 'drift', detail })), [report])
  const keep = useCallback<ActHost['keep']>(async (w) => (box === null ? false : box.keep(w)), [box])
  const host = useMemo<ActHost>(() => ({ receipts, confirm: confirms.ask, keep, grant: (verb, row) => grantOf(viewer, verb, row), openDecision: (id) => { if (team) go(hrefOf({ kind: 'decision', id })) } }), [receipts, confirms, keep, viewer, team, go])
  const shown: Look = look ?? { density: prefs.density, calm: prefs.calm }
  const inside = (
    <KeysProvider singleKeys={team && prefs.singleKeys}><TooltipProvider delay={400} skip={300}><ActHostContext.Provider value={host}><OutboxContext.Provider value={box}><AnnounceContext.Provider value={announcer.say}>
      <MoneyAsked><ConfirmHost confirms={confirms} /></MoneyAsked>
      <PeekHost modules={modules.peeks}>{children}<SheetHost sheets={sheets} modules={modules.sheets} /></PeekHost>
      <ToastRegion receipts={receipts} />
      <UndoKey receipts={receipts} />
      <LiveRegion announcer={announcer} />
    </AnnounceContext.Provider></OutboxContext.Provider></ActHostContext.Provider></TooltipProvider></KeysProvider>
  )
  return <PortsProvider value={ports}>{surface === 'console' ? <ConsoleScope look={shown}>{inside}</ConsoleScope> : <IslandScope surface={surface} look={shown} className={className}>{inside}</IslandScope>}</PortsProvider>
}
export interface FpRootProps extends DataProps { surface: Surface; look?: Look; modules?: Modules }
/** Everything a platform component stands in. The roots of the shell and the frame of the Kit draw one; nothing inside it draws another. */
export function FpRoot({ surface, look, modules, viewer, ports, client, now, children }: FpRootProps) {
  return <RootData viewer={viewer} ports={ports} client={client} now={now}><RootGround surface={surface} look={look} modules={modules}>{children}</RootGround></RootData>
}
