/** Proposal jobs that used to be scripts. Leadership only on the server. */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'

export type SheetInput = { handle: string; amount: string; currency?: string; deliverable?: string; note?: string }
export type SheetRow = {
  handle: string; error: string | null; amount?: number; currency?: string
  cost_aed?: number; sell_aed?: number; in_database?: boolean; measured?: boolean
}
export type SheetPreview = { rows: SheetRow[]; needs_analytics: number; ready: number }
export type WaitingRow = {
  username: string; state: 'waiting' | 'added' | 'refused' | 'failed'; reason: string | null
  analytics_status: string | null; analytics_progress: number | null
}

const base = (id: string) => `${API_CONFIG.BASE_URL}/api/v1/admin/proposals/${id}`

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetchWithAuth(url, init)
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.detail || 'That did not work')
  return json.data as T
}
const post = (v: unknown): RequestInit => ({
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v),
})

export const proposalToolsApi = {
  preview: (id: string, rows: SheetInput[], margin_pct: number) =>
    call<SheetPreview>(`${base(id)}/sheet/preview`, post({ rows, margin_pct })),
  apply: (id: string, rows: SheetInput[], margin_pct: number, confirm_spend: boolean) =>
    call<{ queued: number; revealed: number }>(`${base(id)}/sheet/apply`, post({ rows, margin_pct, confirm_spend })),
  rows: (id: string) => call<{ rows: WaitingRow[] }>(`${base(id)}/sheet`),
  retry: (id: string) => call<{ retried: number }>(`${base(id)}/sheet/retry`, { method: 'POST' }),
  async downloadClientSheet(id: string): Promise<void> {
    const res = await fetchWithAuth(`${base(id)}/client-sheet?format=xlsx`)
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      throw new Error(json?.detail || 'Could not build the sheet')
    }
    const name = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') || '')?.[1] || 'client-sheet.xlsx'
    const url = URL.createObjectURL(await res.blob())
    const a = document.createElement('a')
    a.href = url; a.download = name; a.click()
    URL.revokeObjectURL(url)
  },
}

/** Pasted or uploaded sheet text to rows: handle, price, currency, deliverable, note. */
export function parseSheet(text: string): SheetInput[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const cells = lines.map((l) => (l.includes('\t') ? l.split('\t') : csvCells(l)).map((c) => c.trim()))
  if (cells.length && /handle|username|instagram|creator/i.test(cells[0][0] || '')) cells.shift()
  return cells.map(([handle = '', amount = '', currency = '', deliverable = '', note = '']) => ({
    handle, amount, currency: currency || undefined, deliverable: deliverable || undefined, note: note || undefined,
  }))
}

/** One CSV line, quotes respected, so "3,500" stays one cell. */
function csvCells(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (q && line[i + 1] === '"') { cur += '"'; i++ } else q = !q
    } else if (ch === ',' && !q) { out.push(cur); cur = '' }
    else cur += ch
  }
  out.push(cur)
  return out
}
