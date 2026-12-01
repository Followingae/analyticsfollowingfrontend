import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { p75, Vitals } from '@/platform/data/vitals'
import { hrefOf, idOf, menuOf, opens } from '@/platform/shell/nav'
import type { ScreenManifest } from '@/platform/shell/manifest'
import type { Viewer } from '@/platform/access/viewer'
import { AREAS } from '@/platform/switches/areas'
import { area, built, HIDDEN, redirects, rewrites, screenAt, touches, type Area, type Rule } from '@/platform/switches/rules'

/** Next's own reader of a source, the one that decides in a build. */
const { pathToRegexp } = createRequire(import.meta.url)('next/dist/compiled/path-to-regexp') as { pathToRegexp: (source: string) => RegExp }
const ALL: readonly Area[] = AREAS.map((a) => ({ ...a, ready: true }))
const only = (key: string): readonly Area[] => AREAS.map((a) => ({ ...a, ready: a.key === key }))
/** Next holds the whole value of a cookie against the pattern. */
const named = (r: Rule, cookie: string): boolean => (r.has ?? []).filter((c) => c.type === 'cookie').every((c) => new RegExp(`^${c.value ?? '.*'}$`).test(cookie))
const full = (at: string): string => (at.startsWith('=') ? at.slice(1) : `/work${at}`)

test('rules: how many, with every area ready, with none, and with the master off', () => {
  assert.equal(rewrites(ALL, true).length, 103)
  assert.equal(redirects(ALL, true).length, 231)
  assert.deepEqual([rewrites(ALL, false).length, redirects(ALL, false).length], [0, 0])
  assert.deepEqual([rewrites(AREAS, false).length, redirects(AREAS, false).length], [0, 0])
  const none = AREAS.map((a) => ({ ...a, ready: false }))
  assert.equal(rewrites(none, true).length, 0)
  // With nothing ready: nobody's address, the forwards of addresses that are dead today, and the way back from a new address.
  for (const r of redirects(none, true)) assert.ok(r.source === HIDDEN || r.has === undefined || r.missing !== undefined || r.has.every((c) => c.type === 'query'), r.source)
  assert.ok(redirects(none, true).every((r) => r.permanent === false))
})
test('rules: an area on alone draws its own addresses and nobody else\'s', () => {
  for (const a of AREAS) {
    const mine = rewrites(only(a.key), true)
    assert.equal(mine.length, a.screens.length, a.key)
    for (const r of mine) assert.ok(r.destination.startsWith('/platform/') && a.screens.some(([, page]) => r.destination === `/platform/${page}`), `${a.key} ${r.source}`)
    for (const r of mine) if (r.has?.some((c) => c.type === 'cookie')) for (const other of AREAS) assert.equal(named(r, other.key), other.key === a.key, `${r.source} with ${other.key}`)
  }
})
test('rules: a name inside another name is not that name', () => {
  const sell = rewrites(only('sell'), true)[0], log = rewrites(only('log'), true)[0]
  assert.ok(sell !== undefined && log !== undefined)
  assert.deepEqual(['sell', 'creators.sell', 'sell.today', 'creators.sell.today'].map((c) => named(sell, c)), [true, true, true, true])
  assert.deepEqual(['resell', 'sells', 'creators.resell', 'creators', ''].map((c) => named(sell, c)), [false, false, false, false, false])
  assert.deepEqual(['catalog', 'log', 'inbox.log'].map((c) => named(log, c)), [false, true, true])
})
test('rules: a fixed segment beats a parameter, and a parameter never swallows a fixed sibling', () => {
  const sources = rewrites(ALL, true).map((r) => r.source), at = (s: string) => sources.findIndex((x) => x.startsWith(s))
  assert.ok(at('/work/creators/to-price') >= 0 && at('/work/creators/to-price') < at('/work/creators/:id'))
  assert.ok(at('/work/system/kit/frame/') < at('/work/system/kit/:path*'))
  const one = sources.find((s) => s.startsWith('/work/enrolments/:id'))
  assert.ok(one?.includes('(?!(?:payments)$)'), one)
  assert.equal(screenAt(ALL, '/work/creators/to-price')?.page, 'creators/to-price')
  assert.equal(screenAt(ALL, '/work/creators/abc')?.page, 'creators/record')
  assert.equal(screenAt(ALL, '/work/system/kit/frame/core/a/b')?.opts.frame, 'bare')
  assert.equal(screenAt(ALL, '/review/abc')?.opts.frame, 'room')
  assert.equal(screenAt(ALL, '/briefs/new')?.opts.surface, 'brief')
  assert.equal(screenAt(ALL, '/nowhere'), null)
})
test('rules: touches, for a flip', () => {
  assert.equal(touches(AREAS, 'creators', '/work/creators/abc'), true)
  assert.equal(touches(AREAS, 'creators', '/superadmin/influencers'), true)
  assert.equal(touches(AREAS, 'sell', '/work/creators'), false)
  assert.equal(touches(AREAS, 'review', '/review'), true)
  assert.equal(touches(AREAS, 'nothing', '/work/creators'), false)
})
test('rules: no query is lost and no fallback is dead', () => {
  // A source never names a query in its text: what it asks of one is a condition, so whatever else the request carried goes along.
  for (const r of [...rewrites(ALL, true), ...redirects(ALL, true)]) assert.ok(!/[?](?![!:])/.test(r.source), r.source)
  for (const r of rewrites(ALL, true)) assert.ok(!r.destination.includes('?'), r.destination)
  for (const a of AREAS) for (const [at, , , o] of a.screens) {
    if (o?.fallback === undefined) continue
    const to = full(o.fallback).split('?')[0] ?? '', next = screenAt(AREAS, to.replace(/:\w+/g, 'x'))
    // An address that is taken only with a query key is today's own without it.
    const taken = next !== null && (next.opts.query === undefined || new URLSearchParams(full(o.fallback).split('?')[1] ?? '').has(next.opts.query))
    assert.ok(!taken || next.opts.fallback === undefined, `${at} falls back to ${to}, which is new itself`)
    for (const name of to.match(/:\w+/g) ?? []) assert.ok(at.includes(name), `${at} cannot fill ${name}`)
  }
  // A redirect of one area never ends at an address that the same cookie redirects again.
  const moves = redirects(ALL, true).filter((r) => r.source !== HIDDEN && r.missing === undefined)
  for (const r of moves) assert.ok(!moves.some((m) => m.source === r.destination.split('?')[0] && m.destination.split('?')[0] === r.source), `${r.source} and ${r.destination} send to each other`)
})
test('rules: what a build is made with is always said, empty when it is unset', () => {
  // Next writes in only what is set. Left out, "is the Kit asked for" would be read while the page runs, and the Kit would be in every build.
  const was = { ...process.env }
  delete process.env.NEXT_PUBLIC_PLATFORM
  delete process.env.NEXT_PUBLIC_PLATFORM_KIT
  assert.deepEqual(built(), { NEXT_PUBLIC_PLATFORM: '', NEXT_PUBLIC_PLATFORM_KIT: '' })
  process.env.NEXT_PUBLIC_PLATFORM = '1'
  assert.equal(built().NEXT_PUBLIC_PLATFORM, '1')
  for (const k of ['NEXT_PUBLIC_PLATFORM', 'NEXT_PUBLIC_PLATFORM_KIT']) { const v = was[k]; if (v === undefined) delete process.env[k]; else process.env[k] = v }
})
test('rules: no fallback stands on an address that has a page today', () => {
  // What the tag's build answers at every address, recorded once. A fallback is a redirect while the area is off, so on a page of today it would take the page away.
  const today = JSON.parse(readFileSync(new URL('../e2e/today.json', import.meta.url), 'utf8')) as Record<string, { status: number }>
  const ID = '00000000-0000-4000-8000-000000000001', wrong: string[] = []
  for (const a of AREAS) for (const [at, , , o] of a.screens) {
    if (o?.fallback === undefined || o.open) continue
    // An address is written here as routes.spec wrote it into the table: a/b for a rest, 1 for a number, the made-up id for any other place.
    for (const address of (at.startsWith('=') ? [at.slice(1)] : [`/work${at}`, `/superadmin${at}`]).map((s) => s.replace(/\/:path\*$/, '/a/b').replace(/:number\b/, '1').replace(/:\w+(?:\([^)]*\))?/g, ID))) {
      const was = today[address]
      if (was === undefined) wrong.push(`${address}: the table of today's answers does not hold it, so nobody knows whether it has a page`)
      else if (was.status === 200) wrong.push(`${a.key} ${address}: has a page today and a fallback to ${o.fallback}`)
    }
  }
  assert.deepEqual(wrong, [])
})
test('rules: addresses the bells hold that are dead today are forwarded whatever is on', () => {
  const always = redirects(AREAS.map((a) => ({ ...a, ready: false })), true).filter((r) => r.has === undefined && r.missing === undefined).map((r) => r.source)
  for (const at of ['/admin/proposals/:id', '/work/sourcing/:id', '/admin/campaigns/:id', '/admin/campaigns/:id/review-selections']) assert.ok(always.includes(at), at)
})
test('rules: the area helper', () => {
  assert.deepEqual(area('x', 'console', { ready: false, screens: [] }), { key: 'x', root: 'console', ready: false, screens: [], forwards: [] })
})

const VIEWER: Viewer = { status: 'ready', id: 'p1', name: 'Sara Haddad', image: null, role: 'talent', money: { cost: true, sell: false, margin: false, payout: false }, can: {}, modules: { creators: 'write' }, viewOnly: false, owns: ['talent'] }
const screen = (id: string, page: string, o: Partial<ScreenManifest> = {}): ScreenManifest => ({ id: id as ScreenManifest['id'], page, name: id, modules: 'everyone', phone: 'full', ...o })
test('nav: ids, addresses, the order of the menu and who sees what', () => {
  assert.equal(idOf('creators/to-price'), 'creators.toPrice')
  assert.equal(idOf('today/today'), 'today.today')
  assert.equal(hrefOf(AREAS, 'creators/all'), '/work/creators')
  assert.equal(hrefOf(AREAS, 'creators/record'), null)
  assert.equal(hrefOf(AREAS, 'review/queue'), '/review')
  const screens = [
    screen('creators.duplicates', 'creators/duplicates', { nav: { group: 'creators', icon: 'users', under: 'creators.all' } }),
    screen('finance.business', 'finance/business', { nav: { group: 'finance', icon: 'banknote' }, modules: ['finance'] }),
    screen('creators.all', 'creators/all', { nav: { group: 'creators', icon: 'users', count: 'creators_new' }, modules: ['creators'] }),
    screen('today.today', 'today/today', { nav: { group: 'overview', icon: 'house' } }),
    screen('creators.record', 'creators/record'),
  ]
  const menu = menuOf(screens, AREAS, VIEWER, { creators_new: 3 }, '/work/creators')
  assert.deepEqual(menu.map((g) => g.key), ['overview', 'creators'])
  assert.deepEqual(menu[1]?.items.map((i) => [i.id, i.href, i.count, i.current, i.under.map((u) => u.id)]), [['creators.all', '/work/creators', 3, true, ['creators.duplicates']]])
  assert.equal(menu[0]?.items[0]?.count, null)
  assert.equal(opens(screens[1] ?? screen('a.b', 'a/b'), VIEWER), false)
})
test('vitals: the third quarter, with the presses the browser did not report counted as quick', () => {
  assert.equal(p75([10, 20, 30, 40]), 30)
  assert.equal(p75([]), 0)
  const v = new Vitals()
  v.stand('creators.all', true, 0)
  for (let i = 0; i < 8; i++) v.press()
  v.slow(120); v.slow(300)
  assert.deepEqual(v.batch(), [{ screen: 'creators.all', kind: 'list', n: 8, p75_ms: 40 }])
  assert.deepEqual(v.batch(), [])
  v.click(1000); v.stand('creators.record', false, 1010); v.ready(1500); v.ready(1900)
  assert.deepEqual(v.batch(), [{ screen: 'creators.record', kind: 'open', n: 1, p75_ms: 500 }])
})
test('rules: the folder of the new pages is nobody\'s address, and the files beside it are served', () => {
  const hidden = pathToRegexp(HIDDEN)
  for (const at of ['/platform', '/platform/creators/all', '/platform/kit-frame/core/a/b', '/platform/manifest.webmanifest/x', '/platform/today']) assert.ok(hidden.test(at), at)
  // Only a file directly in the folder is let through: a deeper address that ends like one is hidden with the rest.
  for (const at of ['/platform/kit-frame/G1/a.png', '/platform/creators/manifest.webmanifest', '/platform/a/icon-192.png', '/platform/icon-192.png/x', '/platform/a.png.txt']) assert.ok(hidden.test(at), at)
  for (const at of ['/platform/manifest.webmanifest', '/platform/icon-192.png', '/platform/apple-touch-icon.png', '/platforms', '/work/platform']) assert.ok(!hidden.test(at), at)
  assert.equal(redirects(AREAS, true)[0]?.source, HIDDEN)
})
