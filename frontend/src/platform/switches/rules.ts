/* Data and pure functions only: next.config.ts reads this file, so no React, no "@/" and relative imports only. */
export type TemplateName = 'home' | 'index' | 'record' | 'board' | 'decide' | 'chase' | 'inbox' | 'calendar' | 'create' | 'workspace' | 'report' | 'settings' | 'document' | 'room'
export interface ScreenOpts {
  /** Takes the address only when this query key is present. */
  query?: string
  /** Where a NEW address goes while the area is off, so no link is ever dead. Never set for an address that has a page today. */
  fallback?: string
  /** A NEW address outside the console, drawn without a cookie, so a link in an email works on a fresh device. The root asks the server and sends a person without the area to the fallback. */
  open?: boolean
  /** What stands around the page. Left out: the shell. focus: no sidebar, back and close. room: no shell at all, the page fills the window. wall: an office screen. bare: the guard and nothing else. */
  frame?: 'focus' | 'room' | 'wall' | 'bare'
  /** Outside the console. Left out: review. */
  surface?: 'brief'
}
/** [address, folder under app/platform and under screens or brand-screens, template, options]. '/clients/:id' means /work/clients/:id and /superadmin/clients/:id;
 *  '=/review' is written in full. Folders take no parameters: pages are static and read the id from the address. */
export type Screen = readonly [at: string, page: string, template: TemplateName, opts?: ScreenOpts]
/** [old, new, options]. Under /work and /superadmin; '=/ops/...' in full. The query of the request is kept.
 *  without: only when this query key is absent. always: an address with no page today, whose target has one in both worlds, so no cookie is asked. */
export type Forward = readonly [from: string, to: string, opts?: { without?: string; always?: boolean }]
/** Which root and which route group draw it: (console), (brand) or (public). */
export type Root = 'console' | 'brand' | 'public'
export interface Area {
  readonly key: string
  readonly root: Root
  /** False until every page of the area exists: no cookie can then turn it on. */
  readonly ready: boolean
  readonly screens: readonly Screen[]
  readonly forwards: readonly Forward[]
}
export const area = (key: string, root: Root, o: { ready: boolean; screens: readonly Screen[]; forwards?: readonly Forward[] }): Area => ({ key, root, ready: o.ready, screens: o.screens, forwards: o.forwards ?? [] })

export const COOKIE = 'fp'
/** Read at build. Unset: no rewrite, no redirect, no request, and every page under app/platform answers 404. The branch can be merged and nothing changes for anyone. */
export const LIVE = process.env.NEXT_PUBLIC_PLATFORM === '1'
/** The two values a build is made with, as next.config.ts hands them to Next: written into the code, and empty when nobody set them. Next writes in only
 *  what is set: an unset one would be read while the page runs, and everything behind it, the whole Kit among it, would be built and listed in every page. */
export const built = (): Record<string, string> => ({ NEXT_PUBLIC_PLATFORM: process.env.NEXT_PUBLIC_PLATFORM ?? '', NEXT_PUBLIC_PLATFORM_KIT: process.env.NEXT_PUBLIC_PLATFORM_KIT ?? '' })
/** True once an area of a client or of the public is ready. Until then their browsers ask for nothing, not even for the list of areas. gen.mjs holds it against the area files. */
export const OUTSIDE: boolean = false
/** Local preview only: 'creators.sell', used instead of asking the server. Never set on Vercel. */
export const PREVIEW: readonly string[] | null = process.env.NEXT_PUBLIC_PLATFORM_AREAS?.split('.') ?? null

/** Every address under the folder of the new pages, except a file that lies directly in public/platform. The exception is read against the whole rest of the
 *  address, so a deeper one that only ends like a file (/platform/kit-frame/G1/a.png) is hidden as well. */
export const HIDDEN = '/platform/:path((?!(?:manifest\\.webmanifest|[a-z0-9-]+\\.png)$).*)*'
type Condition = { type: 'cookie' | 'query'; key: string; value?: string }
export interface Rule { source: string; destination: string; has?: Condition[]; missing?: Condition[] }
/** Anchored on both sides inside "fp=creators.log.sell", so "log" never matches "catalog". */
const on = (key: string): Condition => ({ type: 'cookie', key: COOKIE, value: `(?:.*[.])?${key}(?:[.].*)?` })
const query = (key: string): Condition => ({ type: 'query', key })
const full = (at: string, root = '/work'): string => (at.startsWith('=') ? at.slice(1) : root + at)
const roots = (at: string): string[] => (at.startsWith('=') ? [at.slice(1)] : ['/work' + at, '/superadmin' + at])
const tail = (s: string) => s.slice(s.lastIndexOf('/') + 1), head = (s: string) => s.slice(0, s.lastIndexOf('/'))
/** A fixed segment always beats a parameter, and a parameter beats a rest, whatever order the area files are read in. */
const rank = (s: string) => s.split('/').map((p) => (!p.startsWith(':') ? '0' : p.endsWith('*') ? '2' : '1')).join('')
const inOrder = <T extends Rule>(rules: T[]): T[] => rules.sort((a, b) => rank(a.source).localeCompare(rank(b.source)) || Number(b.has?.length ?? 0) - Number(a.has?.length ?? 0) || a.source.localeCompare(b.source))
/** A parameter must not swallow a fixed sibling another area owns: /enrolments/:id and /enrolments/payments. Every area counts, ready or not. */
function guard(at: string, areas: readonly Area[]): string {
  if (!tail(at).startsWith(':') || at.endsWith('*')) return at
  const fixed = [...new Set(areas.flatMap((a) => [...a.screens.map(([s]) => s), ...a.forwards.map(([f]) => f)]).filter((f) => head(f) === head(at) && !tail(f).startsWith(':')).map(tail))]
  return fixed.length ? `${head(at)}/${tail(at)}((?!(?:${fixed.join('|')})$)[^/]+)` : at
}
/** beforeFiles: the same address, drawn by the new tree. Runs before pages and before today's afterFiles rule, so its lookahead never changes. */
export function rewrites(areas: readonly Area[], live: boolean = LIVE): Rule[] {
  if (!live) return []
  return inOrder(areas.filter((a) => a.ready).flatMap((a) => a.screens.map(([at, page, , o]): Rule => ({ source: full(guard(at, areas)), destination: `/platform/${page}`, ...(o?.open ? {} : { has: [on(a.key), ...(o?.query ? [query(o.query)] : [])] }) }))))
}
/** 307 always: a browser keeps a 308 for good, and a switch must be reversible. */
export function redirects(areas: readonly Area[], live: boolean = LIVE): (Rule & { permanent: false })[] {
  if (!live) return []
  const rules = areas.flatMap((a): Rule[] => [
    ...a.forwards.filter(([, , f]) => a.ready || f?.always).flatMap(([from, to, f]) => roots(guard(from, areas)).map((source): Rule => ({ source, destination: full(to), ...(f?.always ? {} : { has: [on(a.key)] }), ...(f?.without ? { missing: [query(f.without)] } : {}) }))),
    ...(a.ready ? a.screens.filter(([at, , , o]) => !at.startsWith('=') && !o?.query).map(([at]): Rule => ({ source: '/superadmin' + guard(at, areas), destination: '/work' + at, has: [on(a.key)] })) : []),
    ...a.screens.flatMap(([at, , , o]): Rule[] => (o?.fallback && !o.open ? [{ source: full(guard(at, areas)), destination: o.fallback.startsWith('=') ? o.fallback.slice(1) : '/work' + o.fallback, missing: [on(a.key)], ...(o.query ? { has: [query(o.query)] } : {}) }] : [])),
  ])
  // Nobody's address: redirects see only what a visitor asked for, never a rewrite, so a page that is off cannot be opened by its folder. With the master off its layout answers 404 instead.
  // What public/platform holds is served by its own name: the team's manifest and its icons. A redirect is read before a file is, so they are left out of it here.
  return [{ source: HIDDEN, destination: '/', permanent: false as const }, ...inOrder(rules).map((r) => ({ ...r, permanent: false as const }))]
}
const pattern = (s: string) => new RegExp(`^${s.replace(/\/:\w+\*$/, '(?:/.*)?').replace(/:\w+(?:\([^)]*\))?/g, '[^/]+')}$`)
/** Does this area draw, or redirect, the page the person is on? Decides whether a flip reloads it. */
export function touches(areas: readonly Area[], key: string, path: string): boolean {
  const a = areas.find((x) => x.key === key), under = (s: string) => new RegExp(pattern(s).source.replace(/\$$/, '(?:/.*)?$'))
  return a !== undefined && [...a.screens.map(([s]) => s), ...a.forwards.map(([f]) => f)].some((at) => roots(at).some((r) => under(r).test(path)))
}
/** The screen an address belongs to, as the roots need it: its page, its frame and its surface. Fixed segments beat parameters here as well. */
export function screenAt(areas: readonly Area[], path: string): { area: Area; page: string; template: TemplateName; opts: ScreenOpts } | null {
  const all = areas.flatMap((a) => a.screens.map(([at, page, template, opts]) => ({ area: a, page, template, opts: opts ?? {}, at: full(at) }))).sort((a, b) => rank(a.at).localeCompare(rank(b.at)))
  const hit = all.find((x) => pattern(x.at).test(path))
  return hit ? { area: hit.area, page: hit.page, template: hit.template, opts: hit.opts } : null
}
