import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { API_ROOT, PATH, PREVIEW, openAreas, openEnvelope, openMe } from '@/platform/data/wire.pure'
import { BRAND_VERBS } from '@/platform/state/verbs.brand'
import { VERBS } from '@/platform/state/verbs'
import { env, logins, origin, sessionOf, type Signed } from '../sign-in'

/** What the browser was written against, held against the server that is running: its own description of its addresses, and its answers to the first questions
 *  every page asks. Until the server knows the platform at all, every test here says so and is skipped. */
const API = join(__dirname, '..', '..', '..', 'src', 'platform', 'api')
const at = (path: string): string => env('FP_SERVER') + API_ROOT + path
const as = (s: Signed, more: Record<string, string> = {}) => ({ headers: { Authorization: `Bearer ${s.bearer}`, ...more }, failOnStatusCode: false })
let founder: Signed, there = false
test.beforeAll(async ({ request }) => {
  founder = await sessionOf(request, 'founder')
  there = (await request.get(at(PATH.me), as(founder))).status() !== 404
})
test.beforeEach(() => { test.skip(!there, 'The server does not know the platform yet.') })

const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => { const f = join(dir, name); return statSync(f).isDirectory() ? files(f) : /(?:client|actions)\.ts$/.test(name) ? [f] : [] })
const shape = (path: string): string => path.split('?')[0]?.replace(/\{[^}]*\}/g, '{}').replace(/\/$/, '') ?? ''
/** Every address a client or an actions file names: a quoted path, a template that starts with one, and a name of PATH. What stands in ${} is a place for an id. */
function asked(file: string): string[] {
  const text = readFileSync(file, 'utf8'), side = /[\\/]api[\\/]brand[\\/]/.test(file) ? '/brand' : /[\\/]api[\\/]public[\\/]/.test(file) ? '/public' : ''
  const known: Readonly<Record<string, string>> = PATH, out = new Set<string>()
  for (const m of text.matchAll(/'(\/[a-z][^'\s]*)'/g)) if (m[1] && !m[1].startsWith('/api/')) out.add(m[1])
  for (const m of text.matchAll(/`((?:\/|\$\{PATH\.\w+\})[^`\s]*)`/g)) out.add((m[1] ?? '').replace(/\$\{PATH\.(\w+)\}/g, (_, k: string) => known[k] ?? '').replace(/\$\{[^}]*\}/g, '{}'))
  for (const m of text.matchAll(/\bPATH\.(\w+)\b(?!\})/g)) { const p = known[m[1] ?? '']; if (p) out.add(p) }
  return [...out].map((p) => shape(API_ROOT + side + p))
}

test('every address of the api folders is one the server describes', async ({ request }) => {
  const res = await request.get(`${env('FP_SERVER')}/openapi.json`, as(founder))
  expect(res.status()).toBe(200)
  const described = new Set(Object.keys(((await res.json()) as { paths: Record<string, unknown> }).paths).map(shape)), missing: string[] = []
  for (const f of files(API)) for (const p of asked(f)) if (!described.has(p)) missing.push(`${f.slice(API.length + 1).replace(/\\/g, '/')}: ${p}`)
  expect([...new Set(missing)]).toEqual([])
})
/** The keys of the server's list that no press of a person carries: they are held while another thing is done, or by nobody. Only these may stand without a verb. */
const NO_PRESS: ReadonlySet<string> = new Set(['creator.phone_view', 'client.email_preview', 'visit.book', 'visit.here', 'booking.withdraw_ask', 'ops.retired'])
const actsOf = (verbs: object): Set<string> => new Set(Object.values<{ act: string | null }>(verbs as Record<string, { act: string | null }>).flatMap((v) => (v.act === null ? [] : [v.act])))
/** Every key of the list of actions, wherever the answer keeps it: the value of a field named action or key that reads as area.word. */
function keysIn(answer: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(answer)) for (const x of answer) keysIn(x, out)
  else if (answer !== null && typeof answer === 'object') for (const [name, v] of Object.entries(answer)) { if ((name === 'action' || name === 'key') && typeof v === 'string' && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(v)) out.add(v); else keysIn(v, out) }
  return out
}

test('every verb asks for a key of the server, and every key of the server has a verb or is one of the six without a press', async ({ request }) => {
  const acts = actsOf(VERBS), brandActs = actsOf(BRAND_VERBS)
  for (const key of NO_PRESS) expect(acts.has(key) || brandActs.has(key), `${key} is listed as having no press, and a verb names it`).toBe(false)
  const me = openMe(openEnvelope<Record<string, unknown>>(200, await (await request.get(at(PATH.me), as(founder))).json()).data)
  const res = await request.get(at(`/access/permissions?person=${encodeURIComponent(me.id)}`), as(founder))
  test.skip(res.status() === 404, 'The server does not list its actions yet.')
  expect(res.status()).toBe(200)
  const keys = keysIn(await res.json())
  expect(keys.size, 'the list of actions is empty, or its keys stand in a field this test does not read').toBeGreaterThan(0)
  expect([...acts].filter((k) => !keys.has(k)).sort(), 'verbs that ask for a key the server does not know').toEqual([])
  expect([...keys].filter((k) => !acts.has(k) && !brandActs.has(k) && !NO_PRESS.has(k)).sort(), 'keys of the server that no verb names').toEqual([])
  expect([...NO_PRESS].filter((k) => !keys.has(k)).sort(), 'keys this test lets through that the server no longer has').toEqual([])
})
test('who this is: the founder, every role of the team, and a client', async ({ request }) => {
  const acts = actsOf(VERBS), brandActs = actsOf(BRAND_VERBS)
  for (const who of ['founder', 'cofounder', 'talent_manager', 'account_manager', 'business_development'] as const) {
    const res = await request.get(at(PATH.me), as(await sessionOf(request, who)))
    expect(res.status(), who).toBe(200)
    const raw = openEnvelope<Record<string, unknown>>(200, await res.json()).data, me = openMe(raw)
    expect(me.id, who).not.toBe('')
    expect(['founder', 'cofounder', 'ceo', 'talent', 'account', 'sales'], who).toContain(me.role)
    expect(['leadership', 'talent', 'account', 'none'], who).toContain(raw['money'])
    expect(me.viewOnly, who).toBe(false)
    // Nothing is granted that no button could ask for, and every grant is one of the two words.
    for (const [key, word] of Object.entries(me.can)) { expect(acts.has(key) || NO_PRESS.has(key), `${who} is granted ${key}, which no verb names`).toBe(true); expect(['do', 'submit'], key).toContain(word) }
    for (const word of Object.values(me.modules)) expect(['view', 'write', 'full']).toContain(word)
  }
  const client = (await logins(request)).find((p) => p.staff_role === null && p.role.startsWith('brand'))
  test.skip(client === undefined, 'The sealed server lists no client login.')
  if (client === undefined) return
  const res = await request.get(at(`/brand${PATH.me}`), as(await sessionOf(request, { email: client.email })))
  expect(res.status()).toBe(200)
  const me = openMe(openEnvelope(200, await res.json()).data)
  expect(['brand', 'merchant', 'view_only']).toContain(me.role)
  expect(me.money).toEqual({ cost: false, sell: false, margin: false, payout: false })
  for (const key of Object.keys(me.can)) expect(brandActs.has(key), `a client is granted ${key}, which no verb of theirs names`).toBe(true)
  // A person of the team is not a client, and a client is not of the team.
  expect((await request.get(at(PATH.me), as(await sessionOf(request, { email: client.email })))).status()).toBe(403)
})
test('which areas are on, and the numbers of the menu', async ({ request }) => {
  const areas = await request.get(at(PATH.areas), as(founder))
  expect(areas.status()).toBe(200)
  const body = openEnvelope<Record<string, unknown>>(200, await areas.json()).data
  expect(Array.isArray(body['areas'])).toBe(true)
  expect(openAreas(body).every((k) => /^[a-z]+$/.test(k))).toBe(true)
  const counts = await request.get(at(PATH.counts), as(founder))
  expect(counts.status()).toBe(200)
  for (const [name, n] of Object.entries(openEnvelope<Record<string, unknown>>(200, await counts.json()).data)) {
    expect(typeof n, name).toBe('number')
    expect(/cost|margin|markup|payout|sell|cents|amount/.test(name), `${name} is money in the counts`).toBe(false)
  }
})
test('nobody is told anything without a session', async ({ request }) => {
  for (const path of [PATH.me, PATH.areas, PATH.counts, PATH.since, `/brand${PATH.me}`, `/brand${PATH.areas}`]) expect((await request.get(at(path), { failOnStatusCode: false })).status(), path).toBe(401)
})
test('a write needs its key, and a thing that was never done cannot be taken back', async ({ request }) => {
  const made = await request.post(at(PATH.views), { ...as(founder), data: { name: 'Contract check', screen: 'contract.check', query: '', shared: false, is_default: false } })
  expect([400, 422], 'a write without its key is refused').toContain(made.status())
  const undo = await request.post(at(`${PATH.undo}/00000000-0000-4000-8000-000000000001`), as(founder, { 'Idempotency-Key': '00000000-0000-4000-8000-0000000000aa' }))
  expect([404, 409, 410]).toContain(undo.status())
  const body = (await undo.json()) as Record<string, unknown>
  expect(typeof body['code'], 'errors are flat: a code beside the sentence').toBe('string')
  expect(typeof body['detail']).toBe('string')
})
test('what changed since a place in the stream', async ({ request }) => {
  const res = await request.get(at(`${PATH.since}?after=0`), as(founder))
  expect(res.status()).toBe(200)
  const body = (await res.json()) as { data?: unknown; meta?: Record<string, unknown> }
  expect(Array.isArray(body.data)).toBe(true)
  for (const hint of body.data as Record<string, unknown>[]) expect(Object.keys(hint).sort()).toEqual(['id', 'kind'])
  expect(body.meta === undefined || 'after' in body.meta || 'resync' in body.meta).toBe(true)
})
test('a browser of ours may send what a press carries, and read the request id', async ({ request }) => {
  const res = await request.fetch(at(PATH.views + PREVIEW), { method: 'OPTIONS', failOnStatusCode: false, headers: { Origin: origin(), 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization,content-type,idempotency-key,x-confirm,x-why,last-event-id' } })
  expect(res.status()).toBeLessThan(300)
  expect(res.headers()['access-control-allow-origin']).toBe(origin())
  const allowed = (res.headers()['access-control-allow-headers'] ?? '').toLowerCase()
  for (const h of ['idempotency-key', 'x-confirm', 'x-why', 'last-event-id']) expect(allowed === '*' || allowed.includes(h), `${h} is not allowed`).toBe(true)
  const got = await request.get(at(PATH.me), as(founder, { Origin: origin() }))
  expect((got.headers()['access-control-expose-headers'] ?? '').toLowerCase()).toContain('x-request-id')
})
