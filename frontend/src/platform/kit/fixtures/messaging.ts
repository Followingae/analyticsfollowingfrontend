import * as z from 'zod/mini'
import type { FilterDef, ListState, Preset, ViewDef } from '@/platform/core/lists/list-state'
import type { Act } from '@/platform/data/act'
import { ApiError } from '@/platform/data/http'
import type { DutyNow, PeekData } from '@/platform/data/ports'
import type { ListDef, ReadDef } from '@/platform/data/query'
import { answer, nothing } from '@/platform/data/small'
import { openProblem } from '@/platform/data/wire.pure'
import type { EntityRef, Kind } from '@/platform/lib/entity'
import type { AlertPrefs } from '@/platform/messaging/alerts/notification-preferences'
import type { DigestLine, DigestLog } from '@/platform/messaging/alerts/digest-log-block'
import type { Draft } from '@/platform/messaging/inbox/agent-draft'
import type { AgentNow } from '@/platform/messaging/inbox/agent-status'
import type { Clock, ConversationRow } from '@/platform/messaging/inbox/conversation-list-item'
import type { ConversationRailProps, RailLane } from '@/platform/messaging/inbox/conversation-rail'
import type { ConversationHead, CreatorChatHeaderProps } from '@/platform/messaging/inbox/creator-chat-header'
import type { MailFull, MailLine } from '@/platform/messaging/inbox/email-message'
import type { ReplyWindow } from '@/platform/messaging/inbox/window-state'
import type { BriefLine } from '@/platform/messaging/log/brief-inbox-entry'
import type { ClientWeeks } from '@/platform/messaging/log/log-adoption-strip'
import type { EntryDefs, EntryQuote, LogEntryFull } from '@/platform/messaging/log/log-entry-peek'
import type { LogEntry } from '@/platform/messaging/log/log-entry-row'
import type { LogViews } from '@/platform/messaging/log/log-filters'
import type { LogTabData, LogTabProps, LogTabView } from '@/platform/messaging/log/log-tab'
import type { OverdueGroup, OverduePage } from '@/platform/messaging/log/overdue-by-owner'
import type { TodayLog, TodayLogBlockProps } from '@/platform/messaging/log/today-log-block'
import type { PickCampaign, PickClient } from '@/platform/messaging/logging/client-campaign-picker'
import type { EntryLink } from '@/platform/messaging/logging/entry-chip'
import type { EntryChange } from '@/platform/messaging/logging/entry-history'
import type { LabelList, LabelRow } from '@/platform/messaging/logging/label-manager'
import type { LogLabel } from '@/platform/messaging/logging/label-chip'
import type { OwnerChoice, Owners, Teammate } from '@/platform/messaging/logging/owner-picker'
import type { QuickFields, QuickLogProps, QuickSeed } from '@/platform/messaging/logging/quick-log'
import type { RecordRef } from '@/platform/messaging/logging/record-picker'
import type { SaidOn } from '@/platform/messaging/logging/source-tag'
import type { StreamItem } from '@/platform/messaging/threads/message-list'
import type { Mentions } from '@/platform/messaging/threads/mention-picker'
import type { Delivery, Message } from '@/platform/messaging/threads/message-row'
import type { Reaction } from '@/platform/messaging/threads/reactions'
import type { ThreadDefs, ThreadHead, ThreadMessage } from '@/platform/messaging/threads/record-thread'
import type { EarlierNote, ThreadEvent } from '@/platform/messaging/threads/system-event'
import type { DeskRow } from '@/platform/messaging/triage/desk-row-actions'
import type { InboxSegment } from '@/platform/messaging/triage/inbox-filters'
import type { RotaDay } from '@/platform/messaging/triage/on-duty-chip'
import type { SnoozeTime } from '@/platform/messaging/triage/snooze-menu'
import type { VerbId } from '@/platform/state/verb'
import { at, dayOf, fromNow, NOW } from './clock'
import { BRAND_CO, creatorRef, LINA, many, OMAR, PEOPLE, ready, ref, SARA, SUMMER_LAUNCH } from './core'

/* The shared builders of messaging: one of everything the Log, the threads and the inbox draw, with the server's own names where the server sends it.
   Every builder takes what a story changes as its last argument. The people and clients are the brief's. Nothing here asks a server. */
const still = (): void => undefined

/* Definitions and presses a story can hand over. */
/** A read that never answers: the story of its loading. */
export const never = <T>(name: string): ReadDef<T> => ({ key: ['fp', 'none', name], fetch: () => Promise.reject(new ApiError(openProblem(0, null, null))), enabled: false })
/** A read that fails. */
export const broken = <T>(name: string): ReadDef<T> => ({ key: ['fp', 'none', name], fetch: () => Promise.reject(new ApiError(openProblem(500, null, 'req_story_1'))) })
/** A list that answers with these rows, all of them. */
export const rowsDef = <R>(name: string, rows: readonly R[]): ListDef<R> => ({ key: ['fp', 'none', 'list', name], fetch: async () => ({ ...answer(rows), meta: { next: null, total: rows.length, asOf: NOW } }) })
/** A press that asks nothing and answers at once. A story of a flow uses a real one, against its answers. */
export const act = <V, K extends VerbId = VerbId>(verb: K): Act<V, unknown, K> => ({
  verb, receipt: () => 'Saved', touches: () => [], send: async () => answer<unknown>(null), card: null, inHand: null, spec: () => null, undo: async () => null, brand: false, hold: null, kept: null,
})

/* What an entry is made of. */
const ROLES = ['Account Manager', 'Talent', 'Talent, on duty', 'Business development', 'Co-founder']
export const teammate = (i: number, over: Partial<Teammate> = {}): Teammate => { const p = PEOPLE[i % PEOPLE.length] ?? SARA; return { id: p.id, name: p.name, role: ROLES[i % ROLES.length] ?? 'Talent', image: null, away: false, cover: null, ...over } }
const choice = (i: number, over: Partial<OwnerChoice> = {}): OwnerChoice => ({ person: teammate(i), open: 4 + i, default: false, blocked: null, ...over })
export const OWNERS: Owners = { me: choice(4), account: [choice(0, { default: true })], duty: [choice(2)], team: [choice(1), choice(3, { person: teammate(3, { away: true, cover: 'Lina Aziz' }) })] }
export const MENTIONS: Mentions = { ...OWNERS, special: [{ key: 'onduty', person: teammate(2) }, { key: 'account', person: teammate(0) }], here: [choice(1)] }
export const record = (kind: Kind, name: string, open = true): RecordRef => ({ ...ref(kind, name), open })
/** The kinds an entry may name. */
export const TAGGED: readonly Kind[] = ['creator', 'proposal', 'booking', 'participant', 'invoice', 'client_list']
const WORDS = ['brief', 'urgent', 'content', 'approval', 'invoice', 'visit', 'shoot', 'report']
export const label = (i: number, over: Partial<LogLabel> = {}): LogLabel => ({ id: `label_${i}`, name: WORDS[i % WORDS.length] ?? 'brief', urgent: i === 1, retired: false, ...over })
const MEANINGS = ['Waiting on a brief from the client', 'Reaches its owner at any hour', 'Content to make or to check', 'Waits for a decision']
export const labelRow = (i: number, over: Partial<LabelRow> = {}): LabelRow => ({ ...label(i), meaning: MEANINGS[i % MEANINGS.length] ?? '', position: i, used_30d: 10 + i * 2, open_entries: 3 + i, retired_at: null, retired_by: null, merged_into: null, version: '1', ...over })
export const LABELS: LabelList = { rows: [...many(6, (i) => labelRow(i)), labelRow(7, { retired: true, retired_at: at(-18, '12:00'), retired_by: teammate(0) })], open: 6, limit: 20 }
export const said = (over: Partial<SaidOn> = {}): SaidOn => ({ channel: 'client_group', group: 'Brand Co group', at: at(-1, '14:05'), what: null, ...over })
export const PICK_CLIENTS: readonly PickClient[] = many(5, (i) => ({ ref: i === 0 ? BRAND_CO : ref('client', `Brand Co ${i + 1}`), yours: i < 2, open: 7 - i, last_logged_at: at(-i, '16:00'), groups: [{ name: 'Brand Co group', link: null }], campaigns: i === 4 ? 0 : 2, prospect: i === 4, merchant: false }))
export const PICK_CAMPAIGNS: readonly PickCampaign[] = [{ ref: SUMMER_LAUNCH, starts: dayOf(1), ends: dayOf(14), live: true }, { ref: ref('campaign', 'Autumn Range'), starts: dayOf(-60), ends: dayOf(-30), live: false }]
const TITLES = ['Swap two creators on the list', 'A price for two reels', 'Send the shoot brief to the venue', 'They prefer evenings', 'Agreed: two reels, no stories']
const ENTRY_KINDS = ['request', 'ask', 'task', 'note', 'decision'] as const
export const entryLink = (i: number, over: Partial<EntryLink> = {}): EntryLink => ({ id: String(1042 + i), number: 1042 + i, kind: ENTRY_KINDS[i % 3] ?? 'request', title: TITLES[i % 3] ?? '', state: 'open', owner: teammate(1), due_at: at(1, '15:00'), late: false, ...over })
/** One entry of the Log. Notes and decisions have no owner, no due and no state, unless a story says so. */
export function entry(i: number, over: Partial<LogEntry> = {}): LogEntry {
  const kind = over.kind ?? ENTRY_KINDS[i % 3] ?? 'request', owned = kind !== 'note' && kind !== 'decision', due = owned ? at(1 + i, '15:00') : null
  return {
    id: String(1042 + i), number: 1042 + i, kind, title: TITLES[ENTRY_KINDS.indexOf(kind)] ?? '', my_take: kind === 'ask' ? 'Keep it under the last one.' : null, client: record('client', 'Brand Co'), campaign: i % 2 === 0 ? record('campaign', 'Summer Launch') : null,
    labels: i % 2 === 0 ? [label(0), label(6)] : [], owner: owned ? teammate(1) : null, due_at: due, late_at: due, late: false, paused: false, state: owned ? 'open' : null, since: at(-1, '14:12'), comments: i % 2 === 0 ? 2 : 0, has_quote: true, quote_hint: 'Can we move the shoot to Thursday?',
    logged_by: teammate(0), logged_at: at(-1, '14:12'), said: said(), brief_id: null, new_to_me: false, urgent: false, nudged_at: null, nudged_by: null, why_not: null, version: '3', ...over,
  }
}
export const quote = (i: number, over: Partial<EntryQuote> = {}): EntryQuote => ({ sender: 'Noura Saeed, Brand Co', at: at(-1, '14:05'), text: ['Can we move the shoot to *Thursday*?', 'The venue is closed on Wednesday.'][i % 2] ?? '', by: teammate(0), added_at: at(-1, '14:12'), correction: false, ...over })
const CHANGE_OF = [['due', 'Tue 15:00', 'Wed 12:00'], ['status', 'Open', 'In progress'], ['labels', null, '#shoot'], ['owner', 'Omar Khalil', 'Lina Aziz'], ['logged', null, null]] as const
export const change = (i: number, over: Partial<EntryChange> = {}): EntryChange => { const [what, before, after] = CHANGE_OF[i % CHANGE_OF.length] ?? CHANGE_OF[0]; return { id: `change_${i}`, at: fromNow(-15 - i * 60), by: teammate(0), by_words: 'the Account Manager', what, before, after, press: `press_${i}`, diff: false, ...over } }
export const CHANGES: readonly EntryChange[] = many(5, (i) => change(i))
export const entryFull = (over: Partial<LogEntryFull> = {}): LogEntryFull => ({
  ...entry(0, over), who: 'Noura Saeed, Brand Co', told_how: null, told_at: null, told_by: null, quotes: [quote(0), quote(1)], records: [record('creator', 'Sara Haddad'), record('booking', 'Summer Launch booking')], resolved_by: [],
  files: [{ id: 'file_0', name: 'moodboard.pdf', type: 'application/pdf', bytes: 2_400_000, by: teammate(0), at: at(-1, '14:12'), role: 'file', pages: 6 }], follow_up_of: null, follow_ups: [], from_ref: null, following: true, unread: 0, last_change: change(0), deal: null, ...over,
})

/* Threads. */
const LINES = ['The venue is free on Thursday, I asked them.', 'Good. Keep the second creator on hold until noon.', 'Both are told.']
const thumbs: Reaction = { glyph: 'thumbsUp', n: 2, mine: true, who: ['Talent', 'Account Manager'] }
export const REACTIONS: readonly Reaction[] = [thumbs, { glyph: 'check', n: 1, mine: false, who: ['Talent'] }]
export const message = (i: number, over: Partial<Message> = {}): Message => ({
  id: `message_${i}`, at: fromNow(-200 + i * 20), author: { is: 'person', ref: PEOPLE[Math.floor(i / 2) % PEOPLE.length] ?? SARA }, body: LINES[i % LINES.length] ?? null, hidden: null, origin: null, mentions: [], records: [], files: [], reactions: [], answered: null,
  edited: null, deleted: null, mentionsMe: false, logged: null, delivery: null, replyTo: null, caption: null, waiting: false, ...over,
})
export const threadEvent = (i: number, over: Partial<ThreadEvent> = {}): ThreadEvent => ({ id: `event_${i}`, at: fromNow(-170 + i * 2), icon: i % 2 === 0 ? 'hourglass' : 'alarmClock', parts: [OMAR, i % 2 === 0 ? ' moved this to Waiting on client' : ' changed the due to Wed 12:00'], kind: 'plain', ...over })
export const STREAM: readonly StreamItem[] = [{ is: 'message', message: message(0) }, { is: 'message', message: message(1) }, { is: 'event', event: threadEvent(0) }, { is: 'message', message: message(2) }, { is: 'message', message: message(3, { reactions: REACTIONS }) }]
export const earlierNote = (over: Partial<EarlierNote> = {}): EarlierNote => ({ label: 'Internal notes', body: 'Prefers evenings.', at: at(-40, '12:00'), by: SARA, changedOn: null, ...over })
export const threadMessage = (i: number, over: Partial<ThreadMessage> = {}): ThreadMessage => ({
  id: `message_${i}`, at: fromNow(-200 + i * 20), author: teammate(Math.floor(i / 2)), author_kind: 'person', body: LINES[i % LINES.length] ?? '', mentions: [], records: [], files: [], reactions: i === 0 ? [thumbs] : [], edited_at: null, versions: [], deleted: false, deleted_by: null,
  deleted_why: null, original: null, entry: null, mentions_me: false, version: '1', ...over,
})
const threadHead = (over: Partial<ThreadHead> = {}): ThreadHead => ({ count: 3, unread: 0, first_unread: null, following: true, wrote: [teammate(0), teammate(1)], earlier: [], about: [entryLink(0)], decisions: [], ...over })
/** A name of its own for every set of rows, so two stories never read each other's answer. */
const named = (what: string, v: unknown): string => `${what}:${JSON.stringify(v)}`
export function threadDefs(o: { head?: Partial<ThreadHead>; messages?: readonly ThreadMessage[] } = {}): ThreadDefs {
  const rows = o.messages ?? many(4, (i) => threadMessage(3 - i))
  return {
    of: { kind: 'booking', id: 'booking_0' }, head: nothing(named('thread-head', o.head ?? null), threadHead(o.head)), messages: (p) => rowsDef(named('thread', [p, rows]), rows), mentions: (text) => nothing(`mentions-${text}`, MENTIONS), comment: act('comment'), edit: act('editComment'),
    react: act('react'), remove: act('deleteComment'), takeOut: act('removeEntry'), keepCard: act('editComment'), follow: act('followThread'), leave: act('leaveThread'), saveFile: act('saveToRecord'), seed: () => SEED, place: 'thread:booking:booking_0', link: (id) => `/work/log/1042?m=${id}`, seen: still,
  }
}

/* Definitions of an entry, of the log of a record and of the quick log. */
/** What "Log this" on a comment opens the quick log with. */
export const SEED: QuickSeed = { kind: 'task', client: BRAND_CO, campaign: SUMMER_LAUNCH, records: [ref('booking', 'Summer Launch booking')], said: { channel: 'comment', what: 'Summer Launch booking', group: null, at: at(0, '13:20') }, quotes: [{ sender: 'Omar Khalil', at: at(0, '13:20'), text: 'The venue asks for the list by Wednesday.' }], from: { kind: 'booking', id: 'booking_0', message: 'message_0' } }
export function entryDefs(over: Partial<LogEntryFull> = {}): EntryDefs {
  return {
    entry: nothing(named('entry', over), entryFull(over)), history: rowsDef('history', CHANGES), thread: { ...threadDefs(), of: { kind: 'log_entry', id: '1042' } }, owners: (text) => nothing(`owners-${text}`, OWNERS), labels: nothing('labels', LABELS), tagged: TAGGED, edit: act('editEntry'),
    setDue: act('setDue'), assign: act('assign'), setLabels: act('setLabels'), setRecords: act('setRecords'), correctQuote: act('correctQuote'), start: act('start'), waitOnClient: act('waitOnClient'), markDone: act('markDone'), wontDo: act('wontDo'), reopen: act('reopen'), tellClient: act('tellClient'),
    nudge: act('nudge'), removeOwn: act('removeOwnEntry'), remove: act('removeEntry'), link: act('linkResolved'), openQuick: still, seen: still,
  }
}
const fields: z.core.$ZodType<QuickFields, QuickFields> = z.custom<QuickFields>()
export const quickProps = (seed: QuickSeed): QuickLogProps => ({
  seed, schema: fields, toEntry: (f) => ({ kind: f.kind, title: f.title, client_id: f.client?.id ?? '', campaign_id: null, written_at: NOW }), clients: (text) => nothing(`clients-${text}`, PICK_CLIENTS), campaigns: (id) => nothing(`campaigns-${id}`, PICK_CAMPAIGNS),
  owners: (o) => nothing(named('owners', o), OWNERS), labels: nothing('labels', LABELS), tagged: TAGGED, log: act('newEntry'), place: 'log.quick', onClose: still,
})
export const LOG_VIEWS: LogViews = { my: 7, by_me: 3, overdue: 2, waiting: 4, open: 18, done_week: 9, new: 2, next: entryLink(0, { due_at: at(3, '09:00') }), labels: [{ label: label(0), open: 3 }], clients: [{ client: BRAND_CO, open: 7, late: 1 }] }
const VIEWS: readonly ViewDef[] = [{ id: 'my', label: 'My open', count: 7, own: false, queue: true }, { id: 'by_me', label: 'Assigned by me', count: 3, own: false }, { id: 'waiting', label: 'Waiting on client', count: 4, own: false }]
export const LOG_PRESETS: readonly Preset[] = [{ id: 'due_today', label: 'Due today', count: 2, set: { due_today: '1' } }, { id: 'late', label: 'Late', count: 1, set: { late: '1' } }, { id: 'new', label: 'New to me', count: 2, set: { new: '1' } }]
export const LOG_FILTERS: readonly FilterDef[] = [{ key: 'client', label: 'Client', kind: 'entity', kinds: ['client'] }, { key: 'owner', label: 'Owner', kind: 'person' }, { key: 'due', label: 'Due between', kind: 'dates' }]
/** The list state of a screen, standing still: the story of a bar over a list. */
export const listState = (over: Partial<ListState> = {}): ListState => ({
  query: {}, view: 'my', q: '', sorts: [], setSorts: still, filtered: false, shape: 'table', columns: { order: [], hidden: [], widths: {} }, setColumns: still, set: still, clear: still, open: null, openRow: still, openOther: still, close: still,
  selection: { ids: new Set(), all: false, onChange: still }, views: VIEWS, dirty: false, save: null, ...over,
})
export const logTabData = (over: Partial<LogTabData> = {}): LogTabData => ({ open: 7, waiting: 2, done_30d: 9, new_to_me: 1, campaigns: [{ ref: null, open: 4, live: true }, { ref: SUMMER_LAUNCH, open: 3, live: true }], agreed: [], rows: many(3, (i) => entry(i)), more: true, ...over })
export const logTabProps = (of: EntityRef, view: Partial<LogTabView> = {}): Omit<LogTabProps, 'tab'> => ({
  of, closed: () => rowsDef('log-closed', many(3, (i) => entry(i, { state: 'done' }))), ...(of.kind === 'client' ? { mail: () => rowsDef('log-mail', many(2, (i) => mailLine(i))) } : {}), view: { segment: 'entries', view: 'open', campaign: null, text: '', ...view }, onView: still, onLog: still, openQuick: still,
  href: (e) => `/work/log/${e.number}`, onOpen: still, onVerb: still,
})
export const todayLog = (over: Partial<TodayLog> = {}): TodayLog => ({ overdue: 2, due_today: 3, new_to_me: 1, overdue_team: 6, overdue_team_oldest_at: at(-3, '12:00'), overdue_rows: many(2, (i) => entry(i, { late: true, due_at: at(-1, '12:00') })), due_rows: many(3, (i) => entry(i, { due_at: at(0, '17:00') })), new_rows: [entry(0, { new_to_me: true })], changed: [], next: entryLink(0), ...over })
export const todayLogProps = (): Omit<TodayLogBlockProps, 'today'> => ({ done: act('markDone'), start: act('start'), take: act('takeBrief'), count: 'overdue', onCount: still, href: (count) => `/work/log?view=${count}`, onOpen: still })
export const overdueGroup = (i: number, over: Partial<OverdueGroup> = {}): OverdueGroup => ({ owner: i === 0 ? null : teammate(i), open_role: 'Account Manager', n: 2, oldest_late_at: at(-3, '12:00'), nudged_at: null, cover: null, rows: many(2, (n) => entry(n, { owner: i === 0 ? null : teammate(i), late: true, due_at: at(-2 + n, '15:00') })), ...over })
export const OVERDUE: OverduePage = { groups: many(3, (i) => overdueGroup(i)), total: 6, as_of: NOW }
export const clientWeeks = (i: number, over: Partial<ClientWeeks> = {}): ClientWeeks => ({ client: i === 0 ? BRAND_CO : ref('client', `Brand Co ${i + 1}`), live: i < 2, weeks: many(8, (w) => ({ monday: dayOf(-7 * (7 - w)), n: (w * 3 + i) % 7 })), this_week: 5, last_week: 4, ...over })
export const briefLine = (over: Partial<BriefLine> = {}): BriefLine => ({ brief: ref('brief', 'Summer Launch brief'), state: 'brief_sent', barter: false, budgetCents: 2_000_000, platforms: ['instagram', 'tiktok'], goLive: 'in January', sentBy: 'Noura Saeed', asked: null, ...over })
export const digestLine = (i: number, over: Partial<DigestLine> = {}): DigestLine => ({ number: 1042 + i, title: TITLES[i % 3] ?? '', client: 'Brand Co', due: 'Tue 15:00', late: false, href: `/work/log/${1042 + i}`, ...over })
export const digestLog = (over: Partial<DigestLog> = {}): DigestLog => ({ overdue: { lines: [digestLine(0, { late: true })], more: 0 }, due_today: { lines: many(2, (i) => digestLine(i)), more: 3 }, new_to_me: { lines: [digestLine(2)], more: 0 }, moved: { lines: [], more: 0 }, team: null, held: [], ...over })

/* The inbox. */
export const agentNow = (over: Partial<AgentNow> = {}): AgentNow => ({ who: 'campaign_manager', state: 'answering', label: 'Agent answering', since: fromNow(-90), why: '', ...over })
export const replyWindow = (over: Partial<ReplyWindow> = {}): ReplyWindow => ({ line: 'app', until: fromNow(1_090), open: true, known: true, last_in: fromNow(-350), ...over })
export const clock = (over: Partial<Clock> = {}): Clock => ({ since: fromNow(-18), due: fromNow(42), state: 'running', duty_told_at: null, founder_told_at: null, ...over })
export const conversation = (i: number, over: Partial<ConversationRow> = {}): ConversationRow => {
  const who = creatorRef(i)
  return {
    id: `conversation_${i}`, kind: 'creator', name: who.name, handle: who.name.toLowerCase().replace(/[^a-z]+/g, '.'), image: null, who, badge: 'message', channel: 'whatsapp', preview: 'I can come on Thursday at 19:00.', preview_hidden: '', preview_by: 'creator', last_at: fromNow(-25 - i * 40), unread: 0, muted: false, has_draft: false,
    agent_draft: false, owner: LINA, owner_away: null, held: null, agent: agentNow(), about: ref('booking', 'Summer Launch booking', { parent: SUMMER_LAUNCH.id }), campaign: SUMMER_LAUNCH, client: BRAND_CO, clock: null, status: 'open', snoozed_until: null, back_from_snooze: false, late: false, version: '2', ...over,
  }
}
export const conversationHead = (over: Partial<ConversationRow> = {}): ConversationHead => ({ row: conversation(0, over), windows: over.kind === 'client' ? [] : [replyWindow()], place: false })
export const chatHeadProps = (): Omit<CreatorChatHeaderProps, 'read'> => ({ owners: (text) => nothing(`owners-${text}`, OWNERS), onOwner: still, onVerb: still, search: null, onSearch: still, record: true, onRecord: still })
const lane = (id: string, words: string, count: number, rows: readonly ConversationRow[]): RailLane => ({ id, label: words, href: `/work/inbox?view=${id}`, count, rows: ready(rows) })
export const railProps = (): ConversationRailProps => ({
  label: 'Conversations', you: 'On duty until 17:00', inbox: { ...lane('mine', 'Inbox', 3, []), rows: null }, sections: [
    { id: 'creators', label: 'Creator chats', lanes: [{ ...lane('creators', 'Mine', 3, many(3, (i) => conversation(i, { unread: i === 0 ? 2 : 0 }))), live: true }, { ...lane('duty', 'On duty', 2, many(2, (i) => conversation(i + 3))), owner: true }] },
    { id: 'mail', label: 'Client email', lanes: [lane('mail', 'Client email', 1, [conversation(5, { kind: 'client', name: 'Brand Co', who: BRAND_CO, handle: null, channel: 'email', agent: null })])] },
  ], foot: [{ ...lane('desk', 'Desk', 4, []), rows: null }], open: 'conversation_0', at: 'mine', href: (row) => `/work/inbox/c/${row.id}`, onOpen: still, verbs: ['assignChat', 'snooze'], onVerb: still, folded: [], onFold: still,
})
export const delivery = (state: Delivery['state'], why = ''): Delivery => ({ state, at: fromNow(-20), why, goesAt: state === 'waits' ? at(1, '09:00') : null })
export const DELIVERIES: readonly Delivery[] = [delivery('sending'), delivery('waits'), delivery('sent'), delivery('delivered'), delivery('read'), delivery('failed', 'WhatsApp refused it'), delivery('unsure'), delivery('held'), delivery('not_tracked')]
export const draft = (over: Partial<Draft> = {}): Draft => ({ id: 'draft_0', source: 'campaign_manager', text: 'Friday 19:00 works. See you at Brand Co Cafe.', why: 'The creator asked to move the visit to Friday. Friday 19:00 is free.', since: fromNow(-12), waits_for: LINA, actions: [{ id: 'book', label: 'and book Fri 19:00' }], stale: false, version: '1', ...over })
export const mailLine = (i: number, over: Partial<MailLine> = {}): MailLine => ({ id: `mail_${i}`, conversation_id: 'conversation_5', direction: i % 2 === 0 ? 'in' : 'out', subject: 'The list for Thursday', preview: 'Thank you. Can we swap two of them?', from_name: i % 2 === 0 ? 'Noura Saeed' : 'Omar Khalil', to_names: [i % 2 === 0 ? 'Omar Khalil' : 'Noura Saeed'], at: at(-i, '11:20'), state: null, bounced: false, about: record('campaign', 'Summer Launch'), attachments: 0, kept: true, logged: null, ...over })
export const mailFull = (over: Partial<MailFull> = {}): MailFull => ({ ...mailLine(0, over), body: 'Thank you. Can we swap two of them? The rest is good.', folded: 'On Sunday the team wrote: the list for Thursday.', full_available: false, to: [{ name: 'Omar Khalil', role: 'Account Manager', address: null, ref: OMAR }], cc: [], from_address: 'noura@example.com', files: [{ kind: 'document', name: 'list.pdf', type: 'application/pdf', file_id: 'file_5', why: '' }], sent_by: null, approved_by: null, source: null, ...over })
export const SEGMENTS: readonly InboxSegment[] = [{ id: 'all', label: 'All', count: 6, late: false }, { id: 'creators', label: 'Creators', count: 4, late: false }, { id: 'mail', label: 'Client email', count: 1, late: false }, { id: 'drafts', label: 'Drafts', count: 1, late: false }]
export const INBOX_VIEWS: readonly ViewDef[] = [{ id: 'mine', label: 'Assigned to me', count: 6, own: false, queue: true }, { id: 'duty', label: 'On duty', count: 2, own: false, queue: true }, { id: 'snoozed', label: 'Snoozed', own: false }, { id: 'done', label: 'Done', own: false }]
export const INBOX_FILTERS: readonly FilterDef[] = [{ key: 'client', label: 'Client', kind: 'entity', kinds: ['client'] }, { key: 'owner', label: 'Owner', kind: 'person' }, { key: 'unread', label: 'Unread only', kind: 'switch' }]
export const SNOOZE_TIMES: readonly SnoozeTime[] = [{ id: 'hour', label: 'In 1 hour', until: fromNow(60) }, { id: 'later', label: 'Later today', until: at(0, '17:00') }, { id: 'tomorrow', label: 'Tomorrow', until: at(1, '09:00') }, { id: 'week', label: 'Next week', until: at(7, '09:00') }]
export const dutyNow = (over: Partial<DutyNow> = {}): DutyNow => ({ who: LINA, until: at(0, '17:00'), next: OMAR, me: false, away: [], ...over })
export const WEEK: readonly RotaDay[] = many(7, (i) => ({ day: dayOf(i), shifts: i > 4 ? [] : [{ id: `shift_${i}`, who: i % 2 === 0 ? LINA : OMAR, cover: i === 2 ? SARA : null, starts_at: at(i, '09:00'), ends_at: at(i, '17:00'), for_role: 'all', version: '1' }], away: i === 2 ? [{ id: 'away_0', who: LINA, cover: SARA, until: dayOf(3) }] : [], uncovered: i === 4 }))
export const deskRow = (over: Partial<DeskRow> = {}): DeskRow => ({ id: 'desk_0', placed: creatorRef(0), conversation: 'conversation_0', assigned: null, logged: null, ...over })
const KIND_LABELS = ['Assigned to me', 'Mentions', 'Due soon', 'Overdue', 'Entries I logged', 'Comments on my entries', 'Creator chats assigned to me', 'Client email on my accounts', 'Live work']
export const alertPrefs = (over: Partial<AlertPrefs> = {}): AlertPrefs => ({ kinds: KIND_LABELS.map((words, i) => ({ key: `kind_${i}`, label: words, push: i < 4, digest: i > 1, locked: null })), quiet_from: '09:00', quiet_to: '17:00', quiet_says: 'Quiet outside these hours and at weekends, except urgent entries and live work.', daily: true, daily_at: ['08:30'], devices: [{ id: 'device_0', label: 'Chrome on Windows', seen_at: fromNow(-5) }, { id: 'device_1', label: 'Phone', seen_at: at(-4, '17:00') }], ...over })
export const peekData = (over: Partial<PeekData> = {}): PeekData => ({ ref: ref('proposal', 'Summer Launch proposal'), state: { map: 'proposal', value: 'draft' }, facts: [{ label: 'Creators', value: '12' }, { label: 'Sell', cents: 2_000_000, side: 'sell' }, { label: 'Cost', cents: 1_400_000, side: 'cost' }, { label: 'Updated', at: at(-1, '12:00') }], ...over })
