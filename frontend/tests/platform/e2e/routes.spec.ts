import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type APIRequestContext } from '@playwright/test'
import { API_ROOT, PATH } from '@/platform/data/wire.pure'
import { AREAS } from '@/platform/switches/areas'
import { COOKIE, type Area } from '@/platform/switches/rules'
import { origin, signIn } from '../sign-in'

/** What today's build answers at every address it has, taken once from a build of the tag. FP_RECORD names that build's output folder and writes the table;
 *  without it the build under test is held against the table. The master value is read here as the build read it, so both are given the same one. */
const TABLE = join(__dirname, 'today.json'), RECORD = process.env.FP_RECORD ?? '', MASTER = process.env.NEXT_PUBLIC_PLATFORM === '1'
const ID = '00000000-0000-4000-8000-000000000001'
interface Answer { status: number; to: string | null; page: string | null }
type Table = Readonly<Record<string, Answer>>
const sample = (at: string): string => at.replace(/\/:path\*$/, '/a/b').replace(/:number\b/, '1').replace(/:\w+(?:\([^)]*\))?/g, ID)
const spellings = (at: string): string[] => (at.startsWith('=') ? [at.slice(1)] : [`/work${at}`, `/superadmin${at}`])
/** Every address an area draws or forwards, in both spellings, with a made-up id where one is carried, and once more with the query key a screen waits for. */
const ofArea = (a: Area): string[] => [...a.screens.map(([at]) => at), ...a.forwards.map(([from]) => from)].flatMap(spellings).map(sample)
  .concat(a.screens.flatMap(([at, , , o]) => (o?.query === undefined ? [] : spellings(at).map((s) => `${sample(s)}?${o.query}=x`))))
const ready = AREAS.filter((a) => a.ready)
const cookieOf = (keys: readonly string[]): Record<string, string> => (keys.length === 0 ? {} : { Cookie: `${COOKIE}=${[...keys].sort().join('.')}` })
/** The page file that drew an answer: its own chunk, named in the document. Two builds name it alike but for the hash. */
const pageOf = (html: string): string | null => { const m = /static\/chunks\/app\/((?:[^"'\\ ]*?\/)?page)-[0-9a-f]+\.js/.exec(html); return m?.[1] === undefined ? null : decodeURIComponent(m[1]) }
async function ask(request: APIRequestContext, at: string, keys: readonly string[] = []): Promise<Answer> {
  const res = await request.get(origin() + at, { maxRedirects: 0, failOnStatusCode: false, headers: { Accept: 'text/html', ...cookieOf(keys) } }), to = res.headers()['location'] ?? null
  return { status: res.status(), to: to === null ? null : to.replace(origin(), ''), page: res.status() === 200 ? pageOf(await res.text()) : null }
}
/** Follows what a browser would. More than five steps is a circle. */
async function lands(request: APIRequestContext, at: string, keys: readonly string[] = []): Promise<{ at: string; status: number; steps: number }> {
  let now = at
  for (let steps = 0; steps <= 5; steps++) {
    const a = await ask(request, now, keys)
    if (a.to === null || a.status < 300 || a.status >= 400) return { at: now, status: a.status, steps }
    now = a.to
  }
  return { at: now, status: 0, steps: 6 }
}
const sql = (text: string): string[] => execFileSync('docker', ['exec', '-e', 'PGOPTIONS=-c default_transaction_read_only=on', process.env.FP_DB ?? 'fp-db', 'psql', '-U', 'postgres', '-d', process.env.FP_DB_NAME ?? 'following', '-v', 'ON_ERROR_STOP=1', '-At', '-c', text], { encoding: 'utf8' }).split(/\r?\n/).filter((l) => l !== '')
/** One address of every form the bells of the sealed database hold. Nothing of it is kept in a file. */
const bells = (): string[] => sql("select min(action_url) from user_notifications where action_url like '/%' group by regexp_replace(regexp_replace(split_part(action_url, '?', 1), '[0-9a-f]{8}-[0-9a-f-]{27}', ':id', 'g'), '^(/creator-analytics)/.*$', '\\1/:name')")
/** The form of an address a bell holds: no id, no handle, no token, no query. Only this is ever written down.
 *  A part that is not a plain lower-case word is somebody's: it becomes a place. */
const formOf = (at: string): string => (at.split('?')[0] ?? at).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, ':id').replace(/^(\/creator-analytics)\/.*$/, '$1/:name')
  .split('/').map((part) => (part === '' || part.startsWith(':') || /^[a-z]+(?:-[a-z]+)*$/.test(part) ? part : ':token')).join('/')
const BELL = 'bell '
const table = (): Table => JSON.parse(readFileSync(TABLE, 'utf8')) as Table
const same = (a: Answer, b: Answer): boolean => a.status === b.status && a.to === b.to && a.page === b.page

test.describe('record', () => {
  test.skip(RECORD === '', 'Only with FP_RECORD: the output folder of a build of the tag, which is the build being served.')
  test('the table of what today answers is written', async ({ request }) => {
    test.setTimeout(600_000)
    const routes = Object.values(JSON.parse(readFileSync(join(RECORD, 'app-path-routes-manifest.json'), 'utf8')) as Record<string, string>)
    const pages = routes.filter((r) => !r.startsWith('/api/') && !r.startsWith('/_')).map((r) => r.replace(/\/\[\[\.\.\.\w+\]\]/g, '').replace(/\[\.\.\.\w+\]/g, 'a/b').replace(/\[\w+\]/g, ID))
    const all = [...new Set([...pages, ...pages.filter((p) => p.startsWith('/superadmin')).map((p) => `/work${p.slice('/superadmin'.length)}`), ...AREAS.flatMap(ofArea), '/work', '/superadmin', '/ops', '/staff', '/login'])].sort()
    const out: Record<string, Answer> = {}
    for (const at of all) out[at] = await ask(request, at)
    // Where every form of address a bell holds ends in today's build. Some are dead today, and that is today's answer.
    for (const at of bells()) out[BELL + formOf(at)] = { status: (await lands(request, at)).status, to: null, page: null }
    // One address a line, so a change of one answer is one line of a diff.
    const lines = Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`)
    writeFileSync(TABLE, ['{', lines.join(',\n'), '}', ''].join('\n'))
    expect(Object.keys(out).length).toBeGreaterThan(100)
  })
})

test.describe('every area off', () => {
  test.skip(RECORD !== '' || !existsSync(TABLE), 'Needs the table of what today answers.')
  test('each of today\'s addresses answers as the tag\'s build does', async ({ request }) => {
    test.setTimeout(600_000)
    const differs: string[] = []
    for (const [at, was] of Object.entries(table())) {
      if (at.startsWith(BELL)) continue
      const now = await ask(request, at)
      if (same(now, was)) continue
      // An address that does not exist today is ours to send on while its area is off: to a page that exists, and never when the master is off.
      const sentOn = MASTER && was.status === 404 && now.status === 307 && (await lands(request, at)).status === 200
      if (!sentOn) differs.push(`${at}: was ${JSON.stringify(was)}, is ${JSON.stringify(now)}`)
    }
    expect(differs).toEqual([])
  })
  test('nothing under the platform folder can be opened', async ({ request }) => {
    for (const at of ['/platform', '/platform/creators/all', '/platform/review/queue', '/platform/visits/report', '/platform/kit-frame/core/a', '/platform/kit-frame/G1/a.png', '/platform/creators/manifest.webmanifest']) {
      const a = await ask(request, at)
      if (MASTER) expect({ at, status: a.status, to: a.to }).toEqual({ at, status: 307, to: '/' })
      else expect({ at, status: a.status }).toEqual({ at, status: 404 })
    }
  })
  test('the files beside the new pages are served by their own names, whatever the master is', async ({ request }) => {
    const manifest = await request.get(`${origin()}/platform/manifest.webmanifest`, { maxRedirects: 0, failOnStatusCode: false })
    expect(manifest.status()).toBe(200)
    const { icons, scope } = (await manifest.json()) as { icons: { src: string }[]; scope: string }
    expect(scope).toBe('/work/')
    for (const icon of [...icons.map((i) => i.src), '/platform/apple-touch-icon.png']) expect((await ask(request, icon)).status, icon).toBe(200)
  })
  test('a signed-out page asks the platform for nothing', async ({ page }) => {
    const asked: string[] = []
    page.on('request', (r) => { if (r.url().includes(API_ROOT)) asked.push(r.url()) })
    await page.goto(`${origin()}/login`)
    await page.waitForLoadState('networkidle')
    expect(asked).toEqual([])
  })
  test('the browser of a test reaches nothing outside this PC', async ({ page }) => {
    // Today's pages ask for a payment script and for pictures of a store on the internet. Here each such request fails at once, and none is answered.
    const answered: string[] = [], outside = (url: string): boolean => /^https?:/.test(url) && !['localhost', '127.0.0.1'].includes(new URL(url).hostname)
    page.on('response', (r) => { if (outside(r.url())) answered.push(r.url().slice(0, 120)) })
    for (const at of ['/login', '/pricing', '/how']) { await page.goto(origin() + at); await page.waitForLoadState('networkidle') }
    const probe = await page.evaluate(() => fetch('https://example.com/', { mode: 'no-cors' }).then(() => 'answered', () => 'refused'))
    expect(probe).toBe('refused')
    expect(answered).toEqual([])
  })
  test('a page of the team asks for the switches when the master is on, and for nothing when it is off', async ({ context, page }) => {
    await signIn(context, 'founder')
    const asked: string[] = []
    page.on('request', (r) => { if (r.url().includes(API_ROOT)) asked.push(new URL(r.url()).pathname) })
    await page.goto(`${origin()}/work/today`)
    await page.waitForLoadState('networkidle')
    if (MASTER) expect([...new Set(asked)]).toEqual([API_ROOT + PATH.areas])
    else expect(asked).toEqual([])
  })
})

test.describe('areas that are ready', () => {
  test.skip(!MASTER || ready.length === 0 || !existsSync(TABLE), 'No area is ready, or the master is off.')
  for (const keys of [...ready.map((a) => [a.key]), ready.map((a) => a.key)]) {
    test(`on: ${keys.join(', ')}`, async ({ request }) => {
      test.setTimeout(600_000)
      const on = ready.filter((a) => keys.includes(a.key)), mine = new Set(on.flatMap(ofArea)), wrong: string[] = []
      for (const a of on) for (const [at, page, , o] of a.screens) {
        if (o?.query !== undefined) continue
        for (const address of spellings(at).map(sample)) {
          const end = await lands(request, `${address}?probe=1`, keys), drawn = end.status === 200 ? (await ask(request, end.at, keys)).page : null
          if (end.steps > 5 || !end.at.includes('probe=1') || drawn === null || !drawn.endsWith(`/${page}/page`)) wrong.push(`${address}: ends at ${end.at} (${end.status}), drawn by ${drawn ?? 'nothing'}`)
        }
      }
      // Every other address is today's, whatever is on.
      for (const [at, was] of Object.entries(table())) {
        if (mine.has(at) || at.startsWith(BELL)) continue
        const now = await ask(request, at, keys)
        if (!same(now, was) && !(was.status === 404 && now.status === 307 && (await lands(request, at, keys)).status === 200)) wrong.push(`${at}: was ${JSON.stringify(was)}, is ${JSON.stringify(now)}`)
      }
      expect(wrong).toEqual([])
    })
  }
  test('a page of the console sends a person who is signed out to the login', async ({ context, page }) => {
    const first = ready.filter((a) => a.root === 'console').flatMap((a) => a.screens.filter(([at]) => !at.includes(':')).map(([at]) => ({ at: spellings(at)[0] ?? '', key: a.key })))[0]
    test.skip(first === undefined, 'No page of the console is ready.')
    if (first === undefined) return
    await context.addCookies([{ name: COOKIE, value: ready.map((a) => a.key).sort().join('.'), url: origin() }])
    await page.goto(origin() + first.at)
    await page.waitForURL(/\/login/)
    expect(new URL(page.url()).searchParams.get('next')).toBe(first.at)
  })
})

test.describe('the Kit', () => {
  const FRAME = '/system/kit/frame/', kit = ready.find((a) => a.screens.some(([at]) => at.startsWith(FRAME)))
  test.skip(!MASTER || kit === undefined || process.env.NEXT_PUBLIC_PLATFORM_KIT !== '1', 'The area that holds the Kit is not ready, or this build was made without the Kit.')
  test('every frame of the Kit sends a person who is signed out to the login', async ({ context, page }) => {
    test.setTimeout(600_000)
    // One frame of every owner: each is a route of its own, so each is asked.
    const frames = join(__dirname, '..', '..', '..', 'src', 'platform', 'generated', 'frames'), wrong: string[] = []
    await context.addCookies([{ name: COOKIE, value: ready.map((a) => a.key).sort().join('.'), url: origin() }])
    for (const file of readdirSync(frames).filter((f) => f.endsWith('.ts')).sort()) {
      const id = /^ {2}'([^']+)':/m.exec(readFileSync(join(frames, file), 'utf8'))?.[1]
      if (id === undefined) continue
      const at = `/work${FRAME}${file.replace(/\.ts$/, '')}/${id}`
      await page.goto(origin() + at)
      const there = await page.waitForURL(/\/login/, { timeout: 15_000 }).then(() => true, () => false)
      if (!there || new URL(page.url()).searchParams.get('next') !== at) wrong.push(`${at}: a person who is signed out ends at ${new URL(page.url()).pathname}`)
      await page.goto('about:blank')
    }
    expect(wrong).toEqual([])
  })
})

test.describe('bells', () => {
  test.skip(RECORD !== '' || !existsSync(TABLE), 'Needs the table of what today answers.')
  test('every address a bell holds arrives where it does today, or somewhere better, with every area off and with every ready area on', async ({ request }) => {
    test.setTimeout(600_000)
    const today = table(), dead: string[] = []
    // What is dead today and forwarded whatever is on must arrive as soon as the master is on.
    const always = AREAS.flatMap((a) => a.forwards.filter(([, , o]) => o?.always).flatMap(([from]) => spellings(from))).map((f) => new RegExp(`^${f.replace(/:\w+/g, '[^/]+')}$`))
    for (const at of bells()) {
      const form = formOf(at), was = today[BELL + form]?.status ?? null, owed = MASTER && always.some((r) => r.test(at.split('?')[0] ?? at))
      for (const keys of MASTER && ready.length > 0 ? [[], ready.map((a) => a.key)] : [[]]) {
        const is = (await lands(request, at, keys)).status
        if (is === 200) continue
        if (owed || is !== was) dead.push(`${form}: ${is} with ${keys.length === 0 ? 'every area off' : 'every ready area on'}, ${was ?? 'not known'} in the tag's build`)
        else test.info().annotations.push({ type: 'dead today too', description: `${form}: ${is}` })
      }
    }
    expect(dead).toEqual([])
  })
})
