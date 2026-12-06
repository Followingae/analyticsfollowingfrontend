/**
 * The Log: a hand-kept record of client requests, Asks, tasks, notes and decisions.
 * People write it. Nothing here sorts, tags or summarises entries.
 */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'

export type LogKind = 'request' | 'ask' | 'task' | 'note' | 'decision'
export type LogStatus = 'open' | 'in_progress' | 'waiting_client' | 'done' | 'wont_do'
export type SaidOn = 'client_whatsapp' | 'team_whatsapp' | 'call' | 'meeting' | 'email' | 'in_person'
export type TagType = 'creator' | 'proposal' | 'booking' | 'invoice' | 'campaign' | 'client'

export const KIND_LABEL: Record<LogKind, string> = {
  request: 'Request', ask: 'Ask', task: 'Task', note: 'Note', decision: 'Decision',
}
export const KIND_HINT: Record<LogKind, string> = {
  request: 'A client asked',
  ask: 'To a colleague',
  task: 'One of us must do it',
  note: 'Worth keeping',
  decision: 'Agreed, and by whom',
}
/** These three cannot be saved without an owner and a due time. */
export const NEEDS_OWNER: LogKind[] = ['request', 'ask', 'task']

export const STATUS_LABEL: Record<LogStatus, string> = {
  open: 'Open', in_progress: 'In progress', waiting_client: 'Waiting on client',
  done: 'Done', wont_do: "Won't do",
}
export const SAID_ON_LABEL: Record<SaidOn, string> = {
  client_whatsapp: 'Client WhatsApp', team_whatsapp: 'Team WhatsApp', call: 'Call',
  meeting: 'Meeting', email: 'Email', in_person: 'In person',
}

export interface LogTag { type: TagType; id: string | null; label: string | null }

export interface LogEntry {
  id: string
  kind: LogKind
  title: string
  body: string | null
  status: LogStatus
  wont_do_reason: string | null
  due_at: string | null
  labels: string[]
  tags: LogTag[]
  said_on: SaidOn | null
  said_at: string | null
  original: string | null
  agreed_by: string | null
  created_at: string
  updated_at: string
  closed_at: string | null
  client_id: string | null
  client: string | null
  campaign_id: string | null
  campaign: string | null
  owner_id: string | null
  owner_email: string | null
  owner_name: string | null
  created_by_email: string | null
  created_by_name: string | null
  from_requests: boolean
  replies: number
  late: boolean
}

export interface LogOptions {
  clients: { id: string; name: string }[]
  owners: { id: string; full_name: string | null; email: string; staff_role: string | null }[]
  labels: string[]
  campaigns: { id: string; name: string; status: string | null }[]
  me: string | null
  can_add_labels: boolean
}

export interface LogThread {
  entry: LogEntry
  replies: { id: string; body: string; created_at: string; actor_email: string | null; actor_name: string | null }[]
  history: { field: string; old_value: string | null; new_value: string | null; created_at: string;
             actor_email: string | null; actor_name: string | null }[]
}

export interface LogFilters {
  client_id?: string
  campaign_id?: string
  owner_id?: string
  status?: string
  kind?: string
  label?: string
  view?: string
  q?: string
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetchWithAuth(`${API_CONFIG.BASE_URL}${path}`, init)
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.detail || 'That did not work')
  return json.data as T
}
const send = (method: string, v?: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: v === undefined ? undefined : JSON.stringify(v),
})

export const logApi = {
  list: (f: LogFilters = {}) => {
    const q = new URLSearchParams()
    Object.entries(f).forEach(([k, v]) => { if (v) q.set(k, v) })
    return call<{ entries: LogEntry[] }>(`/api/v1/admin/log?${q}`)
  },
  options: (clientId?: string) =>
    call<LogOptions>(`/api/v1/admin/log/options${clientId ? `?client_id=${clientId}` : ''}`),
  create: (body: Record<string, unknown>) =>
    call<{ id: string }>('/api/v1/admin/log', send('POST', body)),
  update: (id: string, body: Record<string, unknown>) =>
    call<LogEntry>(`/api/v1/admin/log/${id}`, send('PATCH', body)),
  thread: (id: string) => call<LogThread>(`/api/v1/admin/log/${id}/thread`),
  reply: (id: string, body: string) =>
    call<unknown>(`/api/v1/admin/log/${id}/replies`, send('POST', { body })),
  addLabel: (label: string) =>
    call<{ labels: string[] }>('/api/v1/admin/log/labels', send('POST', { label })),
}

/* UAE time. Every due time is read and shown in Asia/Dubai, whatever the device says. */
const TZ = 'Asia/Dubai'

/** Today's date in the UAE as YYYY-MM-DD. */
export function uaeToday(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86400000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit',
                                            day: '2-digit' }).format(d)
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

/**
 * Plain rules, nothing guessed: "today 17:00", "tomorrow 11:00", "Tue 15:00", "15:00",
 * "2026-12-09 10:30". Returns a UAE wall time "YYYY-MM-DDTHH:MM", or null if not understood.
 */
export function readUaeTime(text: string): string | null {
  const s = text.trim().toLowerCase()
  if (!s) return null
  const iso = s.match(/^(\d{4}-\d{2}-\d{2})[ t](\d{1,2}):(\d{2})$/)
  if (iso) return `${iso[1]}T${iso[2].padStart(2, '0')}:${iso[3]}`
  const m = s.match(/^(?:(today|tomorrow|tmrw|sun|mon|tue|wed|thu|fri|sat)[a-z]*\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/)
  if (!m) return null
  let h = parseInt(m[2], 10)
  const min = m[3] ? parseInt(m[3], 10) : 0
  if (m[4] === 'pm' && h < 12) h += 12
  if (m[4] === 'am' && h === 12) h = 0
  if (h > 23 || min > 59) return null
  let offset = 0
  const day = m[1]
  if (day === 'tomorrow' || day === 'tmrw') offset = 1
  else if (day && day !== 'today') {
    const todayIdx = new Date(`${uaeToday()}T12:00:00`).getDay()
    const want = WEEKDAYS.indexOf(day.slice(0, 3))
    offset = (want - todayIdx + 7) % 7 || 7
  }
  return `${uaeToday(offset)}T${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

/** "Tue 9 Dec, 15:00" in UAE time. */
export function showUae(iso: string | null): string | null {
  if (!iso) return null
  return new Date(iso).toLocaleString('en-GB', {
    timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

/** A stored time as a UAE wall time for a datetime-local input. */
export function toUaeInput(iso: string | null): string {
  if (!iso) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit',
    minute: '2-digit', hour12: false,
  }).formatToParts(new Date(iso))
  const g = (t: string) => parts.find((p) => p.type === t)?.value || '00'
  return `${g('year')}-${g('month')}-${g('day')}T${g('hour') === '24' ? '00' : g('hour')}:${g('minute')}`
}
