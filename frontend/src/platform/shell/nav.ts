import type { Viewer } from '@/platform/access/viewer'
import type { IconKey } from '@/platform/icons/map'
import { screenAt, type Area } from '@/platform/switches/rules'
import type { ScreenManifest } from './manifest'

export type Group = NonNullable<ScreenManifest['nav']>['group']
export const GROUPS: readonly { key: Group; name: string }[] = [
  { key: 'overview', name: 'Overview' }, { key: 'sell', name: 'Sell' }, { key: 'creators', name: 'Creators' }, { key: 'deliver', name: 'Deliver' }, { key: 'finance', name: 'Finance' }, { key: 'company', name: 'Company' },
]
/** 'creators/to-price' is the screen 'creators.toPrice'. */
export const idOf = (page: string): string => page.replace('/', '.').replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase())
/** The menu's order, by page. What hangs under an item follows it. A screen that is not named here comes last in its group, in the order it was collected. */
const ORDER: readonly string[] = [
  'today/today', 'decisions/decisions', 'log/log', 'log/briefs', 'log/overdue', 'inbox/inbox', 'calendar/calendar', 'guide/guide',
  'sell/sales', 'sell/clients', 'sell/merchants', 'sell/proposals', 'sell/sent',
  'creators/all', 'creators/duplicates', 'creators/to-price', 'creators/lists', 'creators/client-lists', 'creators/coverage', 'creators/scout', 'creators/castings', 'creators/reliability',
  'deliver/pipeline', 'deliver/campaigns', 'deliver/app-campaigns', 'deliver/content', 'deliver/content-chase', 'deliver/handovers', 'deliver/enrolments', 'deliver/reports', 'deliver/affiliate-links',
  'finance/business', 'finance/receivables', 'finance/creator-payments', 'finance/contracting', 'creators/rates', 'finance/billing',
  'company/team', 'company/targets', 'company/rules', 'company/permissions', 'company/messages', 'company/screens', 'company/displays',
  'company/creator-app', 'company/app-activity', 'company/app-messages', 'company/app-banners', 'company/app-venues',
  'company/system', 'company/users', 'company/workers', 'company/images', 'company/flaws', 'company/speed', 'system/kit',
].map(idOf)
const placeOf = (id: string): number => { const i = ORDER.indexOf(id); return i < 0 ? ORDER.length : i }

export interface MenuItem { id: string; name: string; href: string; icon: IconKey; /** null: nothing to say, which is not the same as none. */ count: number | null; current: boolean; under: readonly MenuItem[] }
export interface MenuGroup { key: Group; name: string; items: readonly MenuItem[] }
/** The page gate and the menu ask the same question. The server decides the rows. */
export const opens = (m: ScreenManifest, viewer: Viewer): boolean => m.modules === 'everyone' || m.modules.some((k) => Object.hasOwn(viewer.modules, k))
/** The first address of a page that can be opened without knowing a record. null: a page that is only ever reached from a row. */
export function hrefOf(areas: readonly Area[], page: string): string | null {
  for (const a of areas) for (const [at, p] of a.screens) if (p === page && !at.includes(':')) return at.startsWith('=') ? at.slice(1) : `/work${at}`
  return null
}
export const screenOf = (screens: readonly ScreenManifest[], page: string): ScreenManifest | null => screens.find((s) => s.page === page) ?? null
/** What stands in the menu for this person, in the one order there is. An address is the same whether its area is on or off, so no item ever leads nowhere.
 *  A group without an item is left out. */
export function menuOf(screens: readonly ScreenManifest[], areas: readonly Area[], viewer: Viewer, counts: Readonly<Record<string, number>>, path: string): MenuGroup[] {
  const here = screenAt(areas, path)?.page ?? null
  const shown = screens.filter((s) => s.nav !== undefined && opens(s, viewer)).map((s, n) => ({ s, n })).sort((a, b) => placeOf(a.s.id) - placeOf(b.s.id) || a.n - b.n).map((x) => x.s)
  const item = (s: ScreenManifest): MenuItem[] => {
    const href = hrefOf(areas, s.page), key = s.nav?.count
    if (href === null || s.nav === undefined) return []
    return [{ id: s.id, name: s.name, href, icon: s.nav.icon, count: key !== undefined && Object.hasOwn(counts, key) ? counts[key] ?? null : null, current: s.page === here, under: shown.filter((u) => u.nav?.under === s.id).flatMap(item) }]
  }
  return GROUPS.map((g) => ({ ...g, items: shown.filter((s) => s.nav?.group === g.key && s.nav.under === undefined).flatMap(item) })).filter((g) => g.items.length > 0)
}
/** Templates whose page is a list or a queue: a press there is held to the tighter limit. */
export const isList = (template: string): boolean => ['index', 'decide', 'chase', 'inbox', 'board'].includes(template)
