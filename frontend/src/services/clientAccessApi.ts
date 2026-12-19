/** The founder's credit and module controls (app/api/admin/client_access_routes.py). Superadmin only. */
import { ssRaw } from './ssApi'

export interface AccessClient {
  team_id: string; name: string; email: string | null; managed: boolean; plan: string | null
  balance: number; given: number; bought: number; free_modules: string[]; modules_on: string[]
}
export interface AccessGift {
  id: string; amount: number; reason: string; unspent: number; ends_on: string | null; given_at: string
  open: boolean; removed: number | null
}
export interface AccessModule {
  key: string; label: string; state: 'free' | 'on' | 'off' | 'paused' | 'per_use'
  monthly: number | null; ends_on: string | null; renews_at: string | null
}
export interface AccessDetail {
  team_id: string; name: string; email: string | null; managed: boolean; plan: string | null; balance: number
  gifts: AccessGift[]; modules: AccessModule[]
  log: { id: string; what: string; reason: string | null; who: string | null; at: string }[]
  movements: { id: string; what: string; change: number; balance: number | null; at: string }[]
}

export interface CreditCode {
  code: string; credits: number; max_clients: number; used: number; ends_on: string | null; reason: string; live: boolean
}

const A = '/admin/access/clients'
const post = (path: string, body: unknown) => ssRaw(path, { method: 'POST', body: JSON.stringify(body) }) as Promise<AccessDetail>

const C = '/admin/access/codes'

export const clientAccessApi = {
  codes: () => ssRaw(C).then((d) => d.items as CreditCode[]),
  addCode: (b: { code: string; credits: number; max_clients: number; ends_on: string | null; reason: string }) =>
    ssRaw(C, { method: 'POST', body: JSON.stringify(b) }).then((d) => d.items as CreditCode[]),
  stopCode: (code: string) => ssRaw(`${C}/${code}/stop`, { method: 'POST' }).then((d) => d.items as CreditCode[]),
  list: () => ssRaw(A).then((d) => d.items as AccessClient[]),
  detail: (team: string) => ssRaw(`${A}/${team}`) as Promise<AccessDetail>,
  give: (team: string, amount: number, reason: string, ends_on: string | null) => post(`${A}/${team}/credits`, { amount, reason, ends_on }),
  takeBack: (team: string, gift: string, reason: string) => post(`${A}/${team}/gifts/${gift}/take-back`, { reason }),
  openModule: (team: string, module: string, reason: string, ends_on: string | null) => post(`${A}/${team}/modules/${module}/open`, { reason, ends_on }),
  stopModule: (team: string, module: string, reason: string) => post(`${A}/${team}/modules/${module}/stop`, { reason }),
}
