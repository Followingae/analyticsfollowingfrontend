/* Every rule of data/act.ts and data/query.ts, pressed in Chromium on a stage of kit/probe.
   node scripts/platform/stage.mjs <stage> kit/probe && node tests/platform/act.mjs <stage>   (both from the folder that holds src) */
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const req = createRequire(path.join(process.cwd(), '../package.json'))
const { chromium } = req('@playwright/test')
const STAGE = path.resolve(process.argv[2]), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }
const browser = await chromium.launch()
const open = async (story) => {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.log('ERR', e.message)); page.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 200)))
  await page.route('**/*', (r) => { const u = new URL(r.request().url()), f = path.join(STAGE, u.pathname); return u.host === 'localhost' && fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f, contentType: TYPE[path.extname(f)] ?? 'x/x' }) : r.fulfill({ status: 204 }) })
  await page.goto(`http://localhost/index.html?id=kit/probe&story=${story}`)
  return page
}
let page = await open('default')
const text = (s) => page.textContent(s), asked = (k) => page.evaluate((x) => (window.fpAsked ?? []).filter((a) => a.key.startsWith(x)), k), shown = () => page.evaluate(() => fpTest.receipts.shown().map((r) => `${r.line}:${r.state}`).join(' | '))
const until = async (f, want) => { for (let i = 0; i < 80; i++) { if ((await f()) === want) return; await page.waitForTimeout(25) } assert.equal(await f(), want) }
const say = (v) => page.evaluate((x) => { fpTest.say = x; fpTest.asked.length = 0 }, v), specs = () => page.evaluate(() => fpTest.asked)
await until(() => text('#rows'), 'Sara,Omar')
await page.click('#none'); await until(() => text('#none-out'), 'not-done'); assert.equal((await asked('POST /creators')).length, 0); console.log('no grant: nothing happens')
await page.click('#bad'); await until(() => text('#bad-out'), 'not-done'); assert.equal(await text('#bad-on'), 'a:editCreator:conflict'); await until(() => text('#rows'), 'Sara,Omar'); console.log('refused: rolled back, the error on its row')
await page.click('#may'); await until(() => text('#may-out'), 'submitted'); assert.equal(await text('#rows'), 'Sara,Omar'); assert.match(await shown(), /Sent for approval: Change Sara:shown/); console.log('submit: a 202 with held_for_approval is an answer with its id and title, nothing shown as done')
await page.click('#ok'); await until(() => text('#rows'), 'Lina,Omar'); assert.equal(await text('#ok-is'), 'working'); console.log('optimistic: shown while the server is still answering')
await say({ note: null }); await page.click('#moved'); await until(() => text('#moved-out'), 'done'); const m = await asked('POST /proposals/p1/send'); assert.deepEqual(m.map((x) => x.headers['X-Confirm'] ?? null), [null, 'one', 'two']); assert.equal(m[1].headers['Idempotency-Key'], m[2].headers['Idempotency-Key']); assert.equal((await specs()).length, 2); console.log('moved: asked again with what the server says now, one idempotency key for both, done once')
await say({ note: null }); await page.click('#quiet'); await until(() => text('#quiet-out'), 'done'); assert.equal((await specs()).length, 1); console.log('a verb that asks nothing, on an action the server wants confirmed: asked with its card, then done')
await page.click('#nobody'); await until(() => text('#nobody-err'), 'There is nobody to send this to yet.'); await page.click('#broken'); await until(() => text('#broken-err'), 'Busy'); assert.equal((await asked('POST /proposals/p2/send')).length, 1); console.log('nobody to send to, and a preview that failed: said on the row, nothing sent')
await say(null); await page.click('#nobody'); await say(null); await page.click('#thrice'); await until(() => text('#thrice-is'), 'working').catch(() => undefined); await until(() => text('#thrice-out'), 'busy,busy,cancelled'); assert.equal((await specs()).length, 1); assert.equal(await text('#thrice-is'), 'still'); assert.equal((await asked('POST /lists/l1/delete')).length, 1); console.log('three quick presses of a destructive verb: one question, two busy, cancelled sends nothing')
await page.evaluate(() => { fpTest.wait = 300 }); await say({ note: null }); await page.click('#pay'); assert.equal(await text('#pay-is'), 'working'); await page.waitForTimeout(100); const pay = (await specs())[0]; assert.equal(pay.amount.cents, 9000000); assert.equal(pay.kind, 'money'); assert.equal(pay.line, 'Nobody is told.'); await until(() => text('#pay-out'), 'done'); await page.evaluate(() => { fpTest.wait = 0 }); console.log('money: the amount is the server\'s, the label changed before the first answer, nobody to tell does not stop it')
await say(null); await page.click('#routine'); await until(() => text('#routine-out'), 'done'); assert.equal((await specs()).length, 0); assert.deepEqual((await asked('POST /approvals/s1'))[0].body, { seen: 'one' }); const r = await page.evaluate(() => fpTest.receipts.shown().at(-1)); assert.equal(r.line, 'Decided later'); assert.equal(r.ms, 8000); console.log('approve: a routine card is not asked about, its fingerprint travels, the receipt carries Undo for the window')
assert.equal(await page.evaluate(() => fpTest.receipts.press(fpTest.receipts.last().id)), true); assert.equal((await asked('POST /undo/u1')).length, 1)
await say(null); await page.click('#rich'); await until(() => text('#rich-out'), 'cancelled'); const rich = (await specs())[0]; assert.equal(rich.kind, 'money'); assert.equal(rich.amount.cents, 10000000); assert.equal((await asked('POST /approvals/s2')).length, 0); console.log('approve: a card with an amount opens the money question')
await say({ note: null }); await page.click('#stale'); await until(() => text('#stale-out'), 'done'); assert.deepEqual((await asked('POST /approvals/s3')).map((x) => x.body.seen), ['one', 'newer']); assert.equal((await specs()).length, 1); console.log('approve: changed since it was shown, asked with the new card')
await page.click('#double'); await until(() => text('#double-out'), 'busy,done'); assert.equal((await asked('POST /log/entries')).length, 1); await page.click('#other1'); await until(() => text('#other1-out'), 'done'); assert.equal((await asked('POST /log/entries')).length, 2); console.log('a create pressed twice is made once, the next draft is not mistaken for it')
await page.evaluate(() => { fpAnswers['POST /log/entries'] = 'offline' }); await page.click('#kept'); await until(() => text('#kept-out'), 'held'); assert.equal(await page.evaluate(() => fpTest.kept.length), 1); await page.click('#unsure'); await until(() => text('#unsure-err'), 'We could not confirm this. Try again: it will not be done twice.'); console.log('offline: a Log entry is kept on the device, anything else says it could not be confirmed')
await say({ note: 'They chose another agency' }); await page.click('#lose'); await until(() => text('#lose-out'), 'done'); const l = (await asked('POST /deals/d1'))[0]; assert.equal(l.body.reason, 'They chose another agency'); assert.equal(decodeURIComponent(l.headers['X-Why']), 'They chose another agency'); await say(null); await page.click('#lose2'); await until(() => text('#lose2-out'), 'done'); assert.equal((await specs()).length, 0); assert.equal((await asked('POST /deals/d2'))[0].body.reason, 'Too dear'); console.log('a needed reason is asked once, and not at all when the template already has it')
await page.click('#brand'); await until(() => text('#brand-out'), 'done'); const b = await page.evaluate(() => fpTest.receipts.shown().at(-1)); assert.equal(b.ms, 5000); assert.equal(await page.evaluate(() => fpTest.receipts.press(fpTest.receipts.last().id)), true); assert.deepEqual((await asked('POST /brand/undo')).length, 1); assert.equal((await asked('POST /undo/b1')).length, 0); console.log('brand: five seconds, and Undo goes to the brand\'s own address')
await say({ note: null }); await page.click('#brandcard'); await until(() => text('#brandcard-out'), 'done'); const bc = (await specs())[0]; assert.deepEqual(bc.changes, []); assert.equal(bc.amount, null); console.log('brand: a card with a cost in it draws no change and no amount')
await page.click('#bulk'); await until(() => text('#bulk-out'), 'done'); assert.match(await shown(), /2 added. Omar Khalil: Off lists/); assert.deepEqual((await asked('POST /lists/add'))[0].body, { ids: ['1', '2', '3'] }); console.log('bulk: one request, one receipt with what was done and what was refused')
const dl = page.waitForEvent('download').catch(() => null); await page.click('#file'); await until(() => text('#file-out'), 'done'); const d = await dl; assert.equal(d?.suggestedFilename(), 'creators.csv'); console.log('a file is saved under its name')
await page.close()
page = await open('long')
await page.evaluate(() => { let n = 0; window.fpAnswers = { ...window.fpAnswers }; Object.defineProperty(window.fpAnswers, 'GET /clients', { get: () => { const last = (window.fpAsked ?? []).at(-1).key, q = /q=(\w)/.exec(last)[1], c = Number(/cursor=(\d+)/.exec(last)?.[1] ?? 0); n++; if (q === 'b' && window.hold) return 'pending'; return { data: [...Array(2)].map((_, i) => ({ id: `c${c * 2 + i + 1 + (window.shift ?? 0)}`, name: `${q}${c * 2 + i + 1}` })), meta: { next_cursor: c < 5 ? String(c + 1) : null, total: 12 } } } }) })
await page.evaluate(() => fpTest.client.resetQueries()); await until(() => text('#long'), '2 own total 12 next 1 newer 0 first a1')
for (const n of [4, 6]) { await page.click('#more'); await until(async () => (await text('#long')).split(' ')[0], String(n)) }
let before = (await asked('GET /clients')).length
await page.click('#touch'); await until(async () => (await text('#long')).split(' first ')[1], 'Changed'); await page.waitForTimeout(150)
const after = (await asked('GET /clients')).slice(before); assert.equal(after.length, 1); assert.ok(!after[0].key.includes('cursor=1') && !after[0].key.includes('cursor=2')); console.log('a press on a row of a long list of three pages: the row is patched from the answer, one request for the head, no page is read again')
await page.evaluate(() => { window.shift = 100 }); before = (await asked('GET /clients')).length
await page.waitForTimeout(50); await page.evaluate(() => { const c = fpTest.client; c.getQueryCache().getAll().forEach((q) => q.queryKey.at(-1) === 'head' && c.invalidateQueries({ queryKey: q.queryKey })) }); await until(async () => /newer (\d+)/.exec(await text('#long'))[1], '2'); assert.equal((await asked('GET /clients')).length - before, 1); console.log('what is new at its top is one request, and a number')
await page.click('#restart'); await until(async () => (await text('#long')).split(' ')[0], '2'); console.log('restart reads it again from its first page')
await page.evaluate(() => { window.hold = true; window.shift = 0 }); await page.click('#other'); await until(async () => (await text('#long')).split(' ').slice(1, 6).join(' '), 'previous total null next null'); console.log('another filter: the old rows are marked, and have no total and no next page')
await page.close()
page = await open('today')
await until(() => text('#page'), 'false console'); await until(() => text('#host'), 'false console'); await page.click('#leave'); await until(() => text('#host'), 'true console'); console.log('no money: the page at once, the hosts while it is open, and back again after it')
for (const [story, last] of [['failed', 'failed'], ['unreached', 'failed']]) {
  await page.close(); page = await open(story)
  await until(() => text('#rows'), last); assert.equal((await asked('GET /creators')).length, 1)
}
console.log('a read that fails in a story has failed at once, asked once: a picture of an error is never one of the loading before it')
await page.close(); page = await open('clock')
await until(() => text('#now'), 'true'); console.log('the clock of a story stands at the day of the Kit')
await browser.close()
console.log('act ok')
