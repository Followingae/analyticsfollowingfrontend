import assert from 'node:assert/strict'
import http from 'node:http'
import net from 'node:net'
import test from 'node:test'
import pace, { local } from '../pace'

/** One request through the door, as a browser with a proxy sends it: the whole address on the request line. */
const through = (door: URL, address: string): Promise<number> => new Promise((done, fail) => {
  const to = new URL(address)
  http.request({ host: door.hostname, port: door.port, path: address, headers: { host: to.host }, agent: false }, (res) => { res.resume(); done(res.statusCode ?? 0) }).on('error', fail).end()
})
/** What the door says to a browser that asks for a secure tunnel. */
const tunnel = (door: URL, target: string): Promise<string> => new Promise((done, fail) => {
  const socket = net.connect(Number(door.port), door.hostname, () => { socket.write(`CONNECT ${target} HTTP/1.1\r\nHost: ${target}\r\n\r\n`) })
  socket.once('data', (first) => { socket.destroy(); done(String(first).split('\r\n')[0] ?? '') })
  socket.on('error', fail)
})

test('the door of the tests passes what is for this PC and refuses everything else', async () => {
  const here = http.createServer((_, res) => { res.writeHead(200); res.end('here') })
  await new Promise<void>((r) => here.listen(0, '127.0.0.1', r))
  const at = here.address(), port = typeof at === 'object' && at !== null ? at.port : 0
  const before = process.env.FP_PACE, close = await pace()
  try {
    const door = new URL(process.env.FP_PACE ?? '')
    assert.equal(await through(door, `http://localhost:${port}/a?b=1`), 200)
    assert.equal(await through(door, `http://127.0.0.1:${port}/a`), 200)
    // A name that can never be resolved: if the door tried to reach it, the answer would be a 502 as well, but only after the resolver gave up.
    const from = Date.now()
    assert.equal(await through(door, 'http://payments.invalid/v3/'), 502)
    assert.equal(await through(door, 'http://203.0.113.7/picture.jpg'), 502)
    assert.match(await tunnel(door, 'payments.invalid:443'), /^HTTP\/1\.1 502/)
    assert.match(await tunnel(door, '203.0.113.7:443'), /^HTTP\/1\.1 502/)
    assert.ok(Date.now() - from < 2000, 'a refusal is said at once, without asking anybody')
    assert.match(await tunnel(door, `localhost:${port}`), /^HTTP\/1\.1 200/)
  } finally {
    await close()
    here.closeAllConnections()
    await new Promise<void>((r) => here.close(() => r()))
    if (before === undefined) delete process.env.FP_PACE; else process.env.FP_PACE = before
  }
})
test('which names are this PC', () => {
  for (const host of ['localhost', '127.0.0.1', '::1', '[::1]']) assert.ok(local(host), host)
  for (const host of ['', 'localhost.example.com', '127.0.0.1.example.com', '10.0.0.1', 'example.com', 'js.payments.example']) assert.ok(!local(host), host)
})
