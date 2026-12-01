import { API_CONFIG } from '@/config/api'
import { authService } from '@/services/authService'
import { waitForAuthInit } from '@/utils/authInit'
import { tokenManager } from '@/utils/tokenManager'

export const API_BASE: string = API_CONFIG.BASE_URL
const SIGNED_OUT = () => new Response('{"success":false,"code":"signed_out"}', { status: 401, headers: { 'Content-Type': 'application/json' } })
const unavailable = async (r: Response): Promise<boolean> => r.status === 503 && /auth_unavailable/.test(await r.clone().text())
const rest = (ms: number) => new Promise<void>((done) => { setTimeout(done, ms) })
/** The token and its refresh are today's own: one token manager in the browser, one refresh in flight. What is left out is today's interceptor, which throws
 *  on a 202 and ends the session by itself on a failed refresh and on some refusals. Here a dead session is a 401 and nothing more, so what somebody typed stays. */
export async function authFetch(url: string, init: RequestInit = {}): Promise<Response> {
  await waitForAuthInit()
  const go = (token: string) => fetch(url, { ...init, headers: { ...(init.headers as Record<string, string> | undefined), Authorization: `Bearer ${token}` } })
  const token = (await tokenManager.getValidToken()).token
  if (token === null) return SIGNED_OUT()
  let res = await go(token)
  for (let n = 1; n <= 3 && (await unavailable(res)); n++) { await rest(2000 * n); res = await go(token) }
  if (res.status !== 401) return res
  // Another tab, or another screen of this one, may have renewed it meanwhile.
  const held = tokenManager.getTokenSync(), next = held !== null && held !== token ? held : (await authService.refreshToken()).access_token
  return next ? go(next) : res
}
/** Public token pages: no session is read and none is sent. */
export const openFetch = (url: string, init: RequestInit = {}): Promise<Response> => fetch(url, init)
