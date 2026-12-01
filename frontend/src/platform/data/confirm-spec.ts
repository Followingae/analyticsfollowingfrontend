import type { Ask } from '@/platform/state/verb'
import type { Card } from './shape'

export type Side = 'cost' | 'sell' | 'margin' | 'own'
export interface Recipient { name: string; address: string; channel: string | null; role: string | null; warn: string | null }
export interface Reading { was: 'gone' | 'changed' | 'kept'; text: string }
export interface Amount { cents: number; side: Side; lines: readonly { label: string; cents: number }[] }
/** A value as the server says it in before and after. Text is already in the words a person reads. */
export type Word =
  | string | number | boolean | null
  | { state: string; map: string } | { at: string } | { day: string } | { list: readonly string[] } | { ref: { kind: string; id: string; name: string } }
  | { cents: number; side: Side } | { pct: number; side: Side }
/** Drawn by ChangeDiff: states with StatusChip, times with RelativeTime, names with EntityLink, amounts with Money. Never turned into text of its own. */
export interface Change { label: string; from: Word; to: Word }
export interface Outgoing { channel: string; from: string; to: readonly Recipient[]; subject: string | null; text: string; html: string | null; files: readonly { name: string; type: string; size: number }[]; goesAt: string | null; already: readonly { name: string; at: string }[]; after: string }
export interface NoteAsk { label: string; required: boolean }
/** Everything one question can carry. The parts are independent: an amount is shown and typed even when the press also sends, and what is lost is listed even when somebody is told. kind only picks the surface. */
export interface ConfirmSpec {
  kind: 'routine' | 'money' | 'destructive' | 'outbound'
  /** A phrase that names the thing: "Send Summer Launch to Brand Co". */
  title: string
  line: string | null
  /** What is unusual, in words. Drawn above everything else. */
  flags: readonly string[]
  changes: readonly Change[]
  amount: Amount | null
  readings: readonly Reading[]
  typeText: string | null
  message: Outgoing | null
  /** The reason the person writes, in the same box. */
  note: NoteAsk | null
}
/** Typed from 25,000 dirhams, as today's TYPE_TO_CONFIRM_FROM_AED. */
export const TYPE_FROM_CENTS = 2_500_000
/** What has to be typed before the button works: the amount first, then the word of something that cannot come back. */
export const typing = (s: ConfirmSpec): 'amount' | 'word' | null => (s.amount !== null && s.amount.cents >= TYPE_FROM_CENTS ? 'amount' : s.typeText !== null ? 'word' : null)
/** Where focus lands: never on the button that does it. */
export const firstFocus = (s: ConfirmSpec): 'cancel' | 'type' | 'note' => (typing(s) ? 'type' : s.note?.required ? 'note' : 'cancel')
export function typedRight(s: ConfirmSpec, typed: string): boolean {
  const what = typing(s)
  if (what === null) return true
  if (what === 'word') return typed.trim() === s.typeText
  const n = typed.replace(/[^\d.]/g, '')
  return n !== '' && Math.round(Number(n) * 100) === s.amount?.cents
}
const isRec = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === 'object' && v !== null && !Array.isArray(v)
/** undefined: the server wrote something a person cannot read. It is reported, never drawn. */
export function wordOf(v: unknown): Word | undefined {
  if (v === null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return v
  if (!isRec(v)) return undefined
  if (typeof v['state'] === 'string' && typeof v['map'] === 'string') return { state: v['state'], map: v['map'] }
  if (typeof v['at'] === 'string') return { at: v['at'] }
  if (typeof v['day'] === 'string') return { day: v['day'] }
  if (Array.isArray(v['list']) && v['list'].every((x) => typeof x === 'string')) return { list: v['list'] as string[] }
  const r = v['ref']
  return isRec(r) && typeof r['kind'] === 'string' && typeof r['id'] === 'string' && typeof r['name'] === 'string' ? { ref: { kind: r['kind'], id: r['id'], name: r['name'] } } : undefined
}
/** A label a person reads starts with a capital and is not a column name. */
const readable = (k: string): boolean => /^\p{Lu}/u.test(k) && !k.includes('_')
export function changesOf(card: Card): { changes: Change[]; unread: string[] } {
  const changes: Change[] = [], unread: string[] = []
  for (const k of new Set([...Object.keys(card.before), ...Object.keys(card.after)])) {
    const a = card.before[k] ?? null, b = card.after[k] ?? null, from = wordOf(a), to = wordOf(b)
    if (JSON.stringify(a) === JSON.stringify(b)) continue
    if (!readable(k) || from === undefined || to === undefined) unread.push(k)
    else changes.push({ label: k, from, to })
  }
  for (const side of ['cost', 'sell', 'margin', 'own'] as const) {
    const p = card.money?.[side], label = { cost: 'Cost', sell: 'Sell', margin: 'Margin', own: 'Amount' }[side]
    if (typeof p?.to_cents === 'number') changes.push({ label, from: typeof p.from_cents === 'number' ? { cents: p.from_cents, side } : null, to: { cents: p.to_cents, side } })
    if (typeof p?.to_pct === 'number') changes.push({ label: side === 'margin' ? 'Margin %' : `${label} %`, from: typeof p.from_pct === 'number' ? { pct: p.from_pct, side } : null, to: { pct: p.to_pct, side } })
  }
  return { changes, unread }
}
/** The amount a press is about is the server's: the one part that carries a total. Nothing on the screen can say another. */
function amountOf(card: Card): Amount | null {
  for (const side of ['cost', 'sell', 'own', 'margin'] as const) { const p = card.money?.[side]; if (typeof p?.total_cents === 'number') return { cents: p.total_cents, side, lines: p.lines ?? [] } }
  return null
}
export interface Extra { readings?: readonly Reading[] | undefined; typeText?: string | undefined; note?: NoteAsk | undefined }
/** The server's card as the question it becomes. null: sending is the point of it, and there is nobody to send it to. */
export function specOf(ask: Ask, card: Card, x: Extra = {}): ConfirmSpec | null {
  const m = card.message ?? null, to = m?.to ?? [], amount = amountOf(card), readings = x.readings?.length ? x.readings : card.readings ?? []
  if (ask === 'outbound' && to.length === 0) return null
  const message: Outgoing | null = m && to.length ? {
    channel: to[0]?.channel ?? 'email', from: m.from ?? '', to: to.map((r) => ({ name: r.name, address: r.address, channel: r.channel ?? null, role: r.role ?? null, warn: r.warn ?? null })), subject: m.subject ?? null, text: m.body ?? '', html: m.html ?? null,
    files: m.files ?? [], goesAt: m.goes_at ?? null, already: m.already ?? [], after: m.after ?? '',
  } : null
  return {
    kind: message ? 'outbound' : amount ? 'money' : ask === 'destructive' || readings.length ? 'destructive' : 'routine', title: card.title, line: m && !message ? 'Nobody is told.' : null, flags: card.flags, changes: changesOf(card).changes, amount, readings,
    typeText: x.typeText ?? null, message, note: x.note ?? null,
  }
}
/** A question written by hand: for today's endpoints, which have no preview, and for a verb that only asks for its reason. */
export const plainSpec = (title: string, o: Partial<Omit<ConfirmSpec, 'title'>> = {}): ConfirmSpec => ({ kind: 'routine', title, line: null, flags: [], changes: [], amount: null, readings: [], typeText: null, message: null, note: null, ...o })
