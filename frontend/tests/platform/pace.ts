import http from 'node:http'
import net from 'node:net'

/* The sealed server refuses an address that asks more than a hundred times in ten seconds, and every runner on one PC is one address. A page of today
   that is refused draws its failure, and then no picture of it can be held to the pixel. So the tests that walk today's pages send their browser
   through this door: it passes everything on unchanged, and lets at most sixty requests in ten seconds through to the sealed server. The rest wait.
   Started once per run by playwright.platform.config.ts, which gives its address (FP_PACE) to the projects that need it.
   Every request goes out on a connection of its own, and one that is not answered in half a minute is ended with a 502: a page of today waits for
   an answer for ever, and a test would wait with it.
   Nothing leaves this PC through it: a request for any host but this one is answered 502 here, as the browser's own resolver refuses it in the
   projects that do not come through this door (playwright.platform.config.ts). A page of today asks for a payment script and for pictures of a
   store on the internet; a test run must reach neither, and a picture must not depend on what arrived from outside. */
const WINDOW_MS = 10_000, MOST = 60, ANSWER_MS = 30_000
const fresh = new http.Agent({ keepAlive: false })
const here = (host: string): string => (host === 'localhost' ? '127.0.0.1' : host)
/** This PC, by any of its names. */
export const local = (host: string): boolean => host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1'

export default async function pace(): Promise<() => Promise<void>> {
  const paced = process.env.FP_SERVER ? new URL(process.env.FP_SERVER).host : null, sent: number[] = []
  /** Answers when this request may go: at once, or when the oldest of the last sixty is ten seconds old. */
  const turn = async (): Promise<void> => {
    for (;;) {
      const now = Date.now()
      while (sent[0] !== undefined && now - sent[0] > WINDOW_MS) sent.shift()
      if (sent.length < MOST) { sent.push(now); return }
      await new Promise((r) => setTimeout(r, (sent[0] ?? now) + WINDOW_MS - now + 5))
    }
  }
  const server = http.createServer((req, res) => {
    const to = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
    const pass = (): void => {
      // Whoever asked may have left while waiting for a turn: nothing is sent for a page that is gone.
      if (req.socket.destroyed) return
      const out = http.request({ agent: fresh, host: here(to.hostname), port: to.port || 80, path: to.pathname + to.search, method: req.method, headers: req.headers }, (r) => { res.writeHead(r.statusCode ?? 502, r.headers); r.pipe(res) })
      out.setTimeout(ANSWER_MS, () => out.destroy(new Error('not answered')))
      out.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end() })
      res.on('close', () => { if (!res.writableEnded) out.destroy() })
      req.pipe(out)
    }
    if (!local(to.hostname)) { res.writeHead(502); res.end(); return }
    if (to.host === paced) void turn().then(pass); else pass()
  })
  // A secure address is passed through as it is: nothing of it is read here.
  server.on('connect', (req, socket, head) => {
    const [host, port] = (req.url ?? '').split(':')
    if (!local(host ?? '')) { socket.end('HTTP/1.1 502 Bad Gateway\r\n\r\n'); return }
    const up = net.connect(Number(port) || 443, here(host ?? ''), () => { socket.write('HTTP/1.1 200 Connection Established\r\n\r\n'); up.write(head); up.pipe(socket); socket.pipe(up) })
    up.on('error', () => socket.destroy())
    socket.on('error', () => up.destroy())
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  const at = server.address()
  process.env.FP_PACE = typeof at === 'object' && at !== null ? `http://127.0.0.1:${at.port}` : ''
  return async () => { server.closeAllConnections(); await new Promise<void>((r) => server.close(() => r())) }
}
