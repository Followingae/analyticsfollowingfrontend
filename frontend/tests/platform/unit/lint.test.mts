/* Every rule of the platform's lint with a sample it must refuse and one it must allow, run through the real config.
   Texts the words rule refuses are put together here, so this file passes it. Run from the folder that holds src. */
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import path from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

interface Message { ruleId: string | null; message: string; line: number }
interface LinterLike { verify: (code: string, config: unknown, o: { filename: string }) => Message[] }
const cwd = process.cwd(), far = createRequire(path.join(cwd, '../package.json'))
const { Linter } = far('eslint') as { Linter: new (o: { configType: 'flat'; cwd: string }) => LinterLike }
const at = (file: string): string => pathToFileURL(path.join(cwd, file)).href
const config: unknown = (await import(at('eslint.platform.config.mjs')) as { default: unknown }).default
const plugin = (await import(at('scripts/platform/eslint-fp.mjs')) as { RULES: Record<string, unknown> }).RULES
const linter = new Linter({ configType: 'flat', cwd })
const run = (file: string, code: string): Message[] => linter.verify(code, config, { filename: path.join(cwd, file) })

const P = 'src/platform/'
const DASH = String.fromCharCode(0x2014), RANGE = String.fromCharCode(0x2013), FACE = String.fromCodePoint(0x1f600), LETTERS = `${'A'}ED`, NOTE = `${'TO'}DO`
const HOST = `https://scontent.${'cdn'}${'instagram'}.com/a.jpg`
type Sample = readonly [rule: string, refused: boolean, file: string, code: string]
const no = (rule: string, file: string, code: string): Sample => [rule, true, file, code]
const ok = (rule: string, file: string, code: string): Sample => [rule, false, file, code]
const SCREEN = `${P}screens/sell/proposal/proposal.tsx`, CORE = `${P}core/data/tag/tag.tsx`, SHARED = `${P}shared/creators/size-band/size-band.tsx`, DOMAIN = `${P}domain/sell/deal-card/deal-card.tsx`, BRAND = `${P}brand/queues/my-queue/my-queue.tsx`
const SAMPLES: readonly Sample[] = [
  no('fp/layers', SCREEN, `import { Dialog } from '@/platform/primitives/dialog'\nexport const a = Dialog`),
  no('fp/layers', SCREEN, `import { X } from '@/platform/screens/deliver/campaign'\nexport const a = X`),
  no('fp/layers', SCREEN, `import { CreatorCard } from '@/platform/shared/creators/creator-card'\nexport const a = CreatorCard`),
  no('fp/layers', SCREEN, `import { LineChart } from 'recharts'\nexport const a = LineChart`),
  no('fp/layers', CORE, `import { cn } from '@/lib/utils'\nexport const a = cn`),
  no('fp/layers', CORE, `import { b } from '../dash/dash'\nexport const a = b`),
  no('fp/layers', CORE, `import { b } from '@/platform/core/actions/button/button'\nexport const a = b`),
  no('fp/layers', CORE, `import { forwardRef } from 'react'\nexport const a = forwardRef`),
  no('fp/layers', SHARED, `export const a = () => import('@/platform/domain/pricing/price-editor')`),
  no('fp/layers', SHARED, `import Hls from 'hls.js'\nexport const a = Hls`),
  no('fp/layers', `${P}brand-screens/review/queue/queue.tsx`, `import { VERBS } from '@/platform/api/sell/actions'\nexport const a = VERBS`),
  no('fp/layers', `${P}data/extra.ts`, `import { z } from 'zod'\nexport const a = z`),
  ok('fp/layers', SCREEN, `import type { D } from '@/platform/primitives/dialog'\nimport { Record } from '@/platform/templates/record'\nimport { rows } from '@/platform/api/sell/hooks'\nimport { part } from './parts/part'\nimport { Other } from '@/platform/screens/sell/client'\nexport const a: D | null = null, b = [Record, rows, part, Other]`),
  no('fp/layers', DOMAIN, `import { CreatorCard } from '@/platform/shared/creators/creator-card'\nexport const a = CreatorCard`),
  no('fp/layers', `${P}domain/creators/team-creator-card/team-creator-card.tsx`, `import { CreatorPeek } from '@/platform/shared/creators/creator-peek'\nexport const a = CreatorPeek`),
  ok('fp/layers', `${P}domain/creators/team-creator-card/team-creator-card.tsx`, `import { CreatorCard } from '@/platform/shared/creators/creator-card'\nexport const a = CreatorCard`),
  ok('fp/layers', `${P}domain/creators/team-creator-hero/team-creator-hero.tsx`, `import { CreatorHero } from '@/platform/shared/creators/creator-hero'\nexport const a = CreatorHero`),
  ok('fp/layers', SHARED, `export const a = () => import('hls.js')`),
  ok('fp/layers', CORE, `import { cva } from 'class-variance-authority'\nimport { Glyph } from '@/platform/icons/glyph'\nimport { Tooltip } from '@/platform/primitives/tooltip'\nexport const a = [cva, Glyph, Tooltip]`),
  ok('fp/layers', `${P}bridge/parts/frameio.tsx`, `import { Old } from '@/components/content/Old'\nexport const a = Old`),
  ok('fp/layers', `${P}state/maps/booking.map.ts`, `import { defineMap } from '../define'\nexport const a = defineMap`),
  ok('fp/layers', `${P}core/data/tag/tag.stories.tsx`, `import { anything } from '@/platform/domain/sell/deal-card'\nexport const a = anything`),

  no('fp/colour', CORE, `export const A = () => <div className="bg-[#fff]" />`),
  no('fp/colour', CORE, `export const A = () => <div className="text-white" />`),
  no('fp/colour', CORE, `export const A = () => <div className="dark:bg-surface" />`),
  no('fp/colour', CORE, `export const A = () => <div className="text-lime" />`),
  no('fp/colour', CORE, `export const A = () => <div className="bg-primary text-muted-foreground" />`),
  no('fp/colour', CORE, `export const A = () => <div className="bg-amber-100" />`),
  no('fp/colour', CORE, `export const tone = 'oklch(0.7 0.1 120)'`),
  ok('fp/colour', CORE, `export const A = () => <div className="border border-lime-edge bg-lime text-on-lime hover:bg-fill" />`),
  ok('fp/colour', `${P}foundations/extra.ts`, `export const tone = '#a1b2c3'`),
  ok('fp/colour', CORE, `export const at = '#bad-out', words = 'The price is fixed in black and white'`),

  ...['text-sm', 'p-4', 'gap-2', 'mt-s2', 'rounded-md', 'shadow-lg', 'duration-200', 'w-[320px]', 'h-10', 'font-bold', 'z-10', 'md:flex', 'grid-cols-[1fr_2fr]', 'top-2', 'fixed'].map((c) => no('fp/size', SHARED, `export const A = () => <div className="${c}" />`)),
  ok('fp/size', SHARED, `export const A = () => <div className="relative flex min-w-0 flex-col gap-s3 p-inset-panel text-body rounded-card shadow-e1 w-(--fp-w-sheet) aspect-[4/5] @md:grid-cols-2 h-row truncate inset-0 overflow-hidden line-clamp-2" />`),
  ok('fp/size', CORE, `export const A = () => <div className="p-4 text-sm" />`),
  ok('fp/size', SHARED, `export const words = 'The price is fixed', kind = 'grid'`),
  ok('fp/size', `${P}shared/creators/size-band/size-band.stories.tsx`, `export const covers = ['03:size-band', '02:max-w-chip'] as const`),
  no('fp/size', SHARED, `export const A = () => <div className="03:size-band" />`),
  ok('fp/size', `${P}brand/queues/review-email/review-email.stories.tsx`, `export const a = { stories: { 'start-read': 1, 'bottom-bar': 2 } }`),
  no('fp/size', `${P}brand/queues/review-email/review-email.stories.tsx`, `export const a = { stories: { one: { width: 'start-read p-4' } } }`),
  ok('fp/size', `${P}core/overlays/dialog/dialog.tsx`, `export const A = () => <div className="fixed inset-0" />`),

  no('fp/sides', SHARED, `export const A = () => <div className="pl-s2" />`),
  no('fp/sides', SHARED, `export const A = () => <div className="text-left" />`),
  no('fp/sides', DOMAIN, `export const look = 'right-0 absolute'`),
  ok('fp/sides', SHARED, `export const A = () => <div className="ps-s2 text-start start-0" />`),

  no('fp/element', DOMAIN, `export const A = () => <button type="button">Go</button>`),
  no('fp/element', DOMAIN, `export const A = () => <a href="/x">Go</a>`),
  no('fp/element', CORE, `export const A = () => <img alt="" src="/x.png" />`),
  no('fp/element', CORE, `export const A = () => <svg />`),
  no('fp/element', CORE, `export const A = () => <video />`),
  ok('fp/element', `${P}core/actions/button/button.tsx`, `export const A = () => <button type="button">Go</button>`),
  ok('fp/element', `${P}core/charts/ring/ring.tsx`, `export const A = () => <svg />`),
  ok('fp/element', `${P}core/media/video/video.tsx`, `export const A = () => <video />`),
  ok('fp/element', `${P}primitives/store-image/store-image.tsx`, `export const A = () => <img alt="" src="/x.png" />`),
  ok('fp/element', DOMAIN, `export const A = () => <div><span>Go</span></div>`),

  no('fp/style', CORE, `export const A = () => <i style={{ width: 10 }} />`),
  no('fp/style', CORE, `export const A = ({ s }: { s: object }) => <i style={s} />`),
  no('fp/style', CORE, `export const A = ({ rows }: { rows: string[] }) => <ul style={{ '--gap': 1 }}>{rows.map((r) => <li key={r}>{r}</li>)}</ul>`),
  no('fp/style', SCREEN, `export const A = () => <i style={{ '--x': 1 }} />`),
  no('fp/style', CORE, `export interface TagProps { label: string; className?: string }`),
  no('fp/style', DOMAIN, `export const A = ({ label }: { label: string; style?: object }) => <i>{label}</i>`),
  ok('fp/style', `${P}primitives/badge/badge.tsx`, `export interface BadgeProps { className?: string; style?: object }`),
  ok('fp/style', `${P}core/links/app-link/app-link.types.ts`, `export interface AppLinkProps { href: string; className?: string }`),
  ok('fp/style', CORE, `export interface TagProps { label: string; styleOf?: string }`),
  ok('fp/style', CORE, `const at = (x: number) => ({ '--x': x }) as object\nexport const A = ({ x }: { x: number }) => <><i style={{ '--x': x }} /><i style={at(x)} /></>`),

  no('fp/motion', CORE, `export const A = ({ M }: { M: (p: object) => null }) => <M transition={{ duration: 0.2 }} />`),
  no('fp/motion', CORE, `import { animate } from 'motion/react'\nexport const a = animate`),
  no('fp/motion', CORE, `export const a = (el: HTMLElement) => el.animate([], {})`),
  ok('fp/motion', CORE, `import { DUR } from '@/platform/lib/motion/tokens'\nexport const A = ({ M }: { M: (p: object) => null }) => <M initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: DUR.base }} />`),

  no('fp/calls', CORE, `export const a = () => fetch('/x')`),
  no('fp/calls', CORE, `export const a = () => localStorage.getItem('a')`),
  no('fp/calls', CORE, `export const a = () => window.indexedDB`),
  no('fp/calls', CORE, `export const a = (n: number) => n.toLocaleString()`),
  no('fp/calls', CORE, `export const a = () => window.confirm('Sure')`),
  no('fp/calls', CORE, `export const a = () => console.log(1)`),
  no('fp/calls', CORE, `import { useRouter } from 'next/navigation'\nexport const a = useRouter`),
  no('fp/calls', CORE, `export const A = ({ h }: { h: string }) => <div dangerouslySetInnerHTML={{ __html: h }} />`),
  no('fp/calls', CORE, `export const a = () => Date.now()`),
  no('fp/calls', CORE, `export const a = () => new Date().getDay()`),
  no('fp/calls', `${P}core/data/tag/tag.stories.tsx`, `export const a = () => Date.now()`),
  no('fp/calls', `${P}lib/time.pure.ts`, `export const a = () => Date.now()`),
  ok('fp/calls', CORE, `export const a = (at: string, Date: { now: () => number }) => [new Date(at).getTime(), Date.now(), Date.parse(at), performance.now()]`),
  ok('fp/calls', `${P}lib/now.tsx`, `export const a = () => [Date.now(), new Date()]`),
  ok('fp/calls', `${P}data/live.ts`, `export const a = () => Date.now()`),
  ok('fp/calls', `${P}shell/console-root.tsx`, `export const a = () => Date.now()`),
  ok('fp/calls', `${P}bridge/store.ts`, `export const a = () => localStorage.getItem('a')`),
  ok('fp/calls', `${P}lib/address.ts`, `import { usePathname } from 'next/navigation'\nexport const a = usePathname`),
  ok('fp/calls', CORE, `export const a = (ports: { go: (h: string) => void; confirm: () => void }) => { ports.confirm(); ports.go('/x') }`),

  no('fp/portal', `${P}primitives/dialog/dialog.tsx`, `export const A = ({ D }: { D: { Portal: (p: object) => null } }) => <D.Portal />`),
  ok('fp/portal', `${P}primitives/dialog/dialog.tsx`, `import { usePortalTarget } from '@/platform/foundations/scope'\nexport const A = ({ D }: { D: { Portal: (p: object) => null } }) => { const to = usePortalTarget(); return <><D.Portal container={usePortalTarget()} /><D.Portal container={to} /></> }`),

  no('fp/text', CORE, `export const a = 'One ${DASH} two'`),
  no('fp/text', CORE, `// 1,200 ${RANGE} 1,800\nexport const a = 1`),
  no('fp/text', CORE, `export const a = 'Done ${FACE}'`),
  no('fp/text', CORE, `export const a = '${LETTERS} 24,000'`),
  no('fp/text', CORE, `export const a = 'Thu 5${'p'}m'`),
  no('fp/text', CORE, `export const a = '${HOST}'`),
  no('fp/text', 'tests/platform/unit/sample.test.mts', `export const a = 'One ${DASH} two'`),
  ok('fp/text', CORE, `export const a = 'Thu 17:00, 1,200 to 1,800, cost_reel_aed_cents'`),
  ok('fp/text', `${P}lib/format.pure.ts`, `export const a = '${LETTERS} 24,000'`),
  ok('fp/text', `${P}core/forms/time-picker/time-picker.tsx`, `export const a = /5${'p'}m/`),

  no('fp/money-text', `${P}shared/alerts/notification-item/notification-item.tsx`, `import { moneyText } from '@/platform/lib/format.pure'\nexport const a = moneyText(100)`),
  no('fp/money-text', SCREEN, `export const a = (moneyText: (n: number) => string) => moneyText(100)`),
  no('fp/money-text', DOMAIN, `export const A = ({ Money }: { Money: (p: object) => null }) => <Money kind="own" cents={1} />`),
  ok('fp/money-text', `${P}api/finance/export.ts`, `import { moneyText } from '@/platform/lib/format.pure'\nexport const a = moneyText(100)`),
  ok('fp/money-text', BRAND, `export const A = ({ Money }: { Money: (p: object) => null }) => <Money kind="own" cents={1} />`),

  no('fp/brand-safe', SHARED, `export const cost = 1`),
  no('fp/brand-safe', BRAND, `export const a = (row: { margin: number }) => row.margin`),
  no('fp/brand-safe', BRAND, `export interface Row { cost_reel_aed_cents: number }`),
  no('fp/brand-safe', `${P}api/brand/review/types.ts`, `export const a = { internal_notes: '' }`),
  no('fp/brand-safe', BRAND, `export const A = ({ Money }: { Money: (p: object) => null }) => <Money kind="sell" cents={1} />`),
  ok('fp/brand-safe', BRAND, `export const rootMargin = '0px', a = (row: { budget: number }) => row.budget\nexport const A = ({ Money }: { Money: (p: object) => null }) => <Money kind="own" cents={1} />`),
  ok('fp/brand-safe', DOMAIN, `export const cost = 1`),

  no('fp/queue-clear', SCREEN, `import { QueueClear } from '@/platform/core/lists/queue-clear'\nexport const A = () => <QueueClear />`),
  ok('fp/queue-clear', `${P}templates/home/home.tsx`, `import { QueueClear } from '@/platform/core/lists/queue-clear'\nexport const A = () => <QueueClear />`),

  no('fp/one-primary', SCREEN, `export const A = ({ B }: { B: (p: object) => null }) => <><B kind="primary" /><B kind="primary" /></>`),
  no('fp/one-primary', SCREEN, `export const head = { primary: { verb: 'a' } }, foot = { primary: { verb: 'b' } }`),
  ok('fp/one-primary', SCREEN, `export const A = ({ B }: { B: (p: object) => null }) => <><B kind="primary" /><B kind="secondary" /></>`),

  no('fp/stories', `${P}core/data/tag/tag.stories.tsx`, `export const a = () => setTimeout(() => undefined, 1)`),
  no('fp/stories', `${P}core/data/tag/tag.stories.tsx`, `export const a = () => Date.now()`),
  no('fp/stories', `${P}core/data/tag/tag.stories.tsx`, `export const a = () => new Date()`),
  no('fp/stories', `${P}core/data/tag/tag.stories.tsx`, `export const a = () => Math.random()`),
  no('fp/stories', `${P}core/data/tag/tag.stories.tsx`, `export const a = 'https://cdn.sample.test/a.png'`),
  ok('fp/stories', `${P}core/data/tag/tag.stories.tsx`, `export const a = new Date('2026-11-30T10:05:00Z'), b = 'sara@example.com', c = 'https://example.com/review'`),
  ok('fp/stories', `${P}kit/probe/probe.stories.tsx`, `export const a = () => setTimeout(() => undefined, 1)`),

  no('no-empty', CORE, `export const a = (f: () => void) => { try { f() } catch {} }`),
  ok('no-empty', CORE, `export const a = (f: () => void) => { try { f() } catch { return /* Nothing to undo. */ } }`),
  no('no-warning-comments', CORE, `// ${NOTE} later\nexport const a = 1`),
  ok('no-warning-comments', CORE, `// Later is never.\nexport const a = 1`),
  no('max-lines', CORE, `${'export {}\n'.repeat(401)}`),
  ok('max-lines', CORE, `${'export {}\n'.repeat(399)}`),
  no('@typescript-eslint/no-explicit-any', CORE, `export const a: any = 1`),
  no('@typescript-eslint/no-non-null-assertion', CORE, `export const a = (b: string | null) => b!.length`),
  no('@typescript-eslint/consistent-type-imports', CORE, `import { T } from './t'\nexport const a: T | null = null`),
  no('react-hooks/rules-of-hooks', CORE, `import { useState } from 'react'\nexport const A = ({ on }: { on: boolean }) => { if (on) useState(0); return null }`),
  no('jsx-a11y/alt-text', `${P}primitives/store-image/store-image.tsx`, `export const A = () => <img src="/x.png" />`),
]

for (const [rule, refused, file, code] of SAMPLES) {
  test(`${rule} ${refused ? 'refuses' : 'allows'} ${code.slice(0, 70).replace(/\s+/g, ' ')} in ${file.replace(P, '')}`, () => {
    const all = run(file, code), fatal = all.filter((m) => m.ruleId === null), hits = all.filter((m) => m.ruleId === rule)
    assert.deepEqual(fatal.map((m) => m.message), [], 'the sample itself must be read')
    if (refused) assert.ok(hits.length > 0, `expected ${rule}, got ${all.map((m) => m.ruleId).join(', ') || 'nothing'}`)
    else assert.deepEqual(hits.map((m) => m.message), [])
  })
}
test('every rule of the plugin has a sample it refuses and one it allows', () => {
  for (const name of Object.keys(plugin)) {
    assert.ok(SAMPLES.some(([rule, refused]) => rule === `fp/${name}` && refused), `fp/${name} has no refused sample`)
    assert.ok(SAMPLES.some(([rule, refused]) => rule === `fp/${name}` && !refused), `fp/${name} has no allowed sample`)
  }
})
test('a message says what to write instead', () => {
  const [m] = run(SHARED, `export const A = () => <div className="text-sm" />`)
  assert.match(m?.message ?? '', /use text-display, title, heading, body/)
})
