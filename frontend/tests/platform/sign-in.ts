import type { APIRequestContext, BrowserContext } from '@playwright/test'

/** Where the sealed server and its stand-in for the login are. Local values come from the environment and from nowhere else. */
export function env(name: 'FP_SERVER' | 'FP_WORKBENCH' | 'FP_PORT'): string {
  const v = process.env[name]
  if (v === undefined || v === '') throw new Error(`${name} is not set. Source the local values before running the platform tests.`)
  return v
}
export const origin = (): string => `http://localhost:${env('FP_PORT')}`
/** A role of the team, or any account by its address. An address is read from the server's own list, never written in a test. */
export type Who = 'founder' | 'cofounder' | 'talent_manager' | 'account_manager' | 'business_development' | { email: string }
const asked = (who: Who): string => (typeof who !== 'string' ? `email=${encodeURIComponent(who.email)}` : who === 'founder' ? 'role=super_admin' : `staff_role=${who}`)
export interface Signed { /** For requests a test makes itself. */ bearer: string; user: Readonly<Record<string, unknown>>; tokens: string }
/** A session as today's login would leave it: the token, and the person the server says it is. */
export async function sessionOf(request: APIRequestContext, who: Who): Promise<Signed> {
  const got = await request.get(`${env('FP_WORKBENCH')}/workbench/token?${asked(who)}`)
  if (!got.ok()) throw new Error(`No token for ${asked(who).split('=')[0]}: ${got.status()}`)
  const t = (await got.json()) as { access_token: string; refresh_token: string; expires_in?: number }
  const me = await request.get(`${env('FP_SERVER')}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${t.access_token}` } })
  if (!me.ok()) throw new Error(`The server does not know this login: ${me.status()}`)
  const tokens = JSON.stringify({ access_token: t.access_token, refresh_token: t.refresh_token, token_type: 'bearer', expires_at: Date.now() + (t.expires_in ?? 86_400) * 1000 })
  return { bearer: t.access_token, user: (await me.json()) as Record<string, unknown>, tokens }
}
/** Signs a browser context in before its first page. It is written once: a test that signs out stays signed out. */
export async function signIn(context: BrowserContext, who: Who): Promise<Signed> {
  const s = await sessionOf(context.request, who)
  await context.addInitScript(([tokens, user]) => {
    if (window.localStorage.getItem('fp_test_signed') !== null) return
    window.localStorage.setItem('auth_tokens', tokens ?? '')
    window.localStorage.setItem('user_data', user ?? '')
    window.localStorage.setItem('user_last_updated', String(Date.now()))
    window.localStorage.setItem('fp_test_signed', '1')
  }, [s.tokens, JSON.stringify(s.user)])
  return s
}
export interface Login { email: string; role: string; staff_role: string | null }
/** Every login the sealed server has, for a test that needs one of a kind. */
export async function logins(request: APIRequestContext): Promise<readonly Login[]> {
  const got = await request.get(`${env('FP_WORKBENCH')}/workbench/people`)
  if (!got.ok()) throw new Error(`The list of logins did not answer: ${got.status()}`)
  return (await got.json()) as Login[]
}
