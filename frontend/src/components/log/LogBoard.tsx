'use client'

/**
 * The Log as a list: on the Log page (all clients, open first, soonest due) and on a client
 * or campaign page (that record only, newest first, everything).
 * Filters by client, owner, status, kind and label; saved views on the Log page.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Building2, Calendar, Loader2, MessageSquare, NotebookPen, Plus, Quote, Search,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from '@/components/ui/sheet'
import { CARD } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { person } from '@/services/crmApi'
import {
  KIND_LABEL, NEEDS_OWNER, SAID_ON_LABEL, STATUS_LABEL, logApi, showUae, toUaeInput,
  type LogEntry, type LogFilters, type LogKind, type LogOptions, type LogStatus, type LogThread,
} from '@/services/logApi'
import { QuickLog } from '@/components/log/QuickLog'
import { cn } from '@/lib/utils'
import { LIST_KEYS_HINT_DONE, useListKeys } from '@/hooks/useListKeys'

const ALL = '__all'
const STATUSES: LogStatus[] = ['open', 'in_progress', 'waiting_client', 'done', 'wont_do']
const KINDS: LogKind[] = ['request', 'ask', 'task', 'note', 'decision']
const VIEWS = [
  { key: '', label: 'Everything open' },
  { key: 'mine', label: 'My open' },
  { key: 'by_me', label: 'Assigned by me' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'waiting', label: 'Waiting on client' },
]

const hasArabic = (s: string) => /[؀-ۿ]/.test(s)
const who = (name: string | null, email: string | null) => name || person(email)

const STATUS_TONE: Record<LogStatus, string> = {
  open: 'bg-muted text-foreground',
  in_progress: 'bg-[var(--tone-info-wash)] text-[var(--tone-info-ink)]',
  waiting_client: 'bg-[var(--tone-warn-wash)] text-[var(--tone-warn-ink)]',
  done: 'bg-[var(--tone-good-wash)] text-[var(--tone-good-ink)]',
  wont_do: 'bg-muted text-muted-foreground',
}

function Pick({ value, onChange, placeholder, items, className }: {
  value: string; onChange: (v: string) => void; placeholder: string
  items: { value: string; label: string }[]; className?: string
}) {
  return (
    <Select value={value || ALL} onValueChange={(v: string) => onChange(v === ALL ? '' : v)}>
      <SelectTrigger className={cn('h-9 w-auto min-w-[9rem]', className)}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{placeholder}</SelectItem>
        {items.map((i) => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}

export function LogBoard({ clientId, campaignId, logOpen, onLogOpenChange }: {
  /** Set on a client or campaign page: that record only, newest first. */
  clientId?: string
  campaignId?: string
  /** Lets the page header own the Log button. */
  logOpen?: boolean
  onLogOpenChange?: (v: boolean) => void
}) {
  const onRecord = !!(clientId || campaignId)
  const [rows, setRows] = useState<LogEntry[]>([])
  const [opts, setOpts] = useState<LogOptions | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [view, setView] = useState('')
  const [fClient, setFClient] = useState('')
  const [fOwner, setFOwner] = useState('')
  const [fStatus, setFStatus] = useState(onRecord ? 'all' : '')
  const [fKind, setFKind] = useState('')
  const [fLabel, setFLabel] = useState('')
  const [q, setQ] = useState('')
  const [ownOpen, setOwnOpen] = useState(false)
  const [opened, setOpened] = useState<string | null>(null)
  const quickOpen = logOpen ?? ownOpen
  const setQuickOpen = onLogOpenChange ?? setOwnOpen

  useEffect(() => { logApi.options().then(setOpts).catch(() => undefined) }, [])

  const load = useCallback(async () => {
    setLoading(true)
    const f: LogFilters = {
      client_id: clientId || fClient || undefined,
      campaign_id: campaignId,
      owner_id: fOwner || undefined,
      status: fStatus || undefined,
      kind: fKind || undefined,
      label: fLabel || undefined,
      view: view || undefined,
      q: q.trim() || undefined,
    }
    try {
      const d = await logApi.list(f)
      setRows(d.entries || [])
      setFailed(false)
    } catch (e) {
      setFailed(true)
      toast.error(e instanceof Error ? e.message : 'Could not read the Log')
    } finally { setLoading(false) }
  }, [clientId, campaignId, fClient, fOwner, fStatus, fKind, fLabel, view, q])

  useEffect(() => { const t = setTimeout(() => { void load() }, q ? 250 : 0); return () => clearTimeout(t) },
            [load, q])

  const late = useMemo(() => rows.filter((r) => r.late).length, [rows])

  // j / k move, o opens, d marks the entry done.
  const openAt = useCallback((i: number) => { if (rows[i]) setOpened(rows[i].id) }, [rows])
  const doneAt = useCallback(async (i: number) => {
    const r = rows[i]
    if (!r || r.status === 'done' || r.status === 'wont_do') return
    try { await logApi.update(r.id, { status: 'done' }); toast.success('Done'); void load() } catch (e) {
      toast.error(e instanceof Error ? e.message : 'That did not work')
    }
  }, [rows, load])
  const { active } = useListKeys({ count: rows.length, onOpen: openAt, onDone: doneAt, enabled: !opened && !quickOpen })

  return (
    <div className="space-y-4">
      {!onRecord && (
        <div className="flex flex-wrap gap-1.5">
          {VIEWS.map((v) => (
            <Button key={v.key} size="sm" variant={view === v.key ? 'default' : 'outline'}
                    onClick={() => setView(v.key)}>
              {v.label}
            </Button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {!onRecord && (
          <Pick value={fClient} onChange={setFClient} placeholder="Every client"
                items={(opts?.clients || []).map((c) => ({ value: c.id, label: c.name }))} />
        )}
        <Pick value={fOwner} onChange={setFOwner} placeholder="Any owner"
              items={[{ value: 'me', label: 'Me' }, { value: 'none', label: 'Nobody' },
                      ...(opts?.owners || []).map((o) => ({ value: o.id, label: o.full_name || o.email }))]} />
        <Pick value={fStatus} onChange={setFStatus} placeholder={onRecord ? 'Any status' : 'Open'}
              items={[...(onRecord ? [{ value: 'open', label: 'Open' }] : [{ value: 'all', label: 'Any status' }]),
                      { value: 'closed', label: 'Closed' },
                      ...STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))]} />
        <Pick value={fKind} onChange={setFKind} placeholder="Every kind"
              items={KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))} />
        {!!opts?.labels.length && (
          <Pick value={fLabel} onChange={setFLabel} placeholder="Any label"
                items={opts.labels.map((l) => ({ value: l, label: `#${l}` }))} />
        )}
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="h-9 w-48 pl-8" value={q} onChange={(e) => setQ(e.target.value)}
                 placeholder="Search" aria-label="Search the Log" />
        </div>
        {onRecord && logOpen === undefined && (
          <Button size="sm" className="ml-auto" onClick={() => setQuickOpen(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Log
          </Button>
        )}
        {!onRecord && late > 0 && (
          <span className="ml-auto text-ds-caption font-medium text-[var(--tone-bad-ink)]">{late} late</span>
        )}
      </div>

      <ReadState
        failed={failed} loading={loading} empty={rows.length === 0}
        what="the Log" onRetry={load}
        nothing={onRecord ? 'Nothing logged here yet.' : 'Nothing open matches.'}
        skeleton={<div className="flex items-center gap-2 py-10 text-ds-caption">
          <Loader2 className="h-4 w-4 animate-spin" /> Reading the Log
        </div>}
      >
        <div className="flex flex-col gap-2">
          {rows.map((r, i) => <EntryRow key={r.id} r={r} onRecord={onRecord} onOpen={() => setOpened(r.id)}
                                        index={i} active={i === active} />)}
        </div>
      </ReadState>

      <QuickLog open={quickOpen} onOpenChange={setQuickOpen} onSaved={load}
                clientId={clientId} campaignId={campaignId} />
      <EntrySheet id={opened} opts={opts} onClose={() => setOpened(null)} onChanged={load} />
    </div>
  )
}

function EntryRow({ r, onRecord, onOpen, index, active }: {
  r: LogEntry; onRecord: boolean; onOpen: () => void; index: number; active: boolean
}) {
  const closed = r.status === 'done' || r.status === 'wont_do'
  return (
    <button type="button" onClick={onOpen} data-list-key={index} title={LIST_KEYS_HINT_DONE}
            className={cn(CARD, 'w-full bg-card p-4 text-left transition-colors hover:bg-muted/40',
                          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary',
                          active && 'ring-2 ring-primary/60',
                          closed && 'opacity-75')}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="text-ds-overline">{KIND_LABEL[r.kind]}</Badge>
        <span className={cn('text-ds-label font-semibold', closed && 'line-through')}>{r.title}</span>
        <span className={cn('rounded-full px-2 py-0.5 text-ds-overline', STATUS_TONE[r.status])}>
          {STATUS_LABEL[r.status]}
        </span>
        {r.labels.map((l) => (
          <span key={l} className="text-ds-caption text-muted-foreground">#{l}</span>
        ))}
      </div>
      {r.original && (
        <p dir={hasArabic(r.original) ? 'rtl' : 'auto'}
           className="reading-width mt-1.5 line-clamp-2 border-l-2 pl-2 text-ds-caption text-muted-foreground">
          {r.original}
        </p>
      )}
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-ds-caption text-muted-foreground">
        {!onRecord && r.client && (
          <span className="inline-flex items-center gap-1"><Building2 className="h-3 w-3" />{r.client}</span>
        )}
        <span>{r.campaign || 'General'}</span>
        <span>· {r.owner_id ? `${who(r.owner_name, r.owner_email)} has it` : 'Nobody has it'}</span>
        {r.due_at && (
          <span className={cn('inline-flex items-center gap-1',
                              r.late && 'font-medium text-[var(--tone-bad-ink)]')}>
            <Calendar className="h-3 w-3" />{showUae(r.due_at)}{r.late ? ', late' : ''}
          </span>
        )}
        {r.said_on && <span>· {SAID_ON_LABEL[r.said_on]}</span>}
        {r.replies > 0 && (
          <span className="inline-flex items-center gap-1"><MessageSquare className="h-3 w-3" />{r.replies}</span>
        )}
        <span>· logged {new Date(r.created_at).toLocaleDateString('en-GB', { timeZone: 'Asia/Dubai', day: 'numeric', month: 'short' })}</span>
      </p>
    </button>
  )
}

const FIELD_WORD: Record<string, string> = {
  created: 'logged it', status: 'moved it', owner_id: 'gave it to someone', due_at: 'changed the due time',
  title: 'renamed it', body: 'edited the detail', kind: 'changed the kind', labels: 'changed labels',
  tags: 'changed tags', campaign_id: 'moved the campaign', agreed_by: 'set who agreed',
  wont_do_reason: 'gave the reason',
}

function EntrySheet({ id, opts, onClose, onChanged }: {
  id: string | null; opts: LogOptions | null; onClose: () => void; onChanged: () => void
}) {
  const [t, setT] = useState<LogThread | null>(null)
  const [reply, setReply] = useState('')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!id) return
    try { setT(await logApi.thread(id)) } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not open it')
    }
  }, [id])

  useEffect(() => { setT(null); setReply(''); setReason(''); void load() }, [load])

  const patch = async (body: Record<string, unknown>, said: string) => {
    if (!id) return
    setBusy(true)
    try {
      await logApi.update(id, body)
      toast.success(said)
      await load(); onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'That did not work')
    } finally { setBusy(false) }
  }

  const sendReply = async () => {
    if (!id || !reply.trim()) return
    setBusy(true)
    try {
      await logApi.reply(id, reply.trim())
      setReply(''); await load(); onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not reply')
    } finally { setBusy(false) }
  }

  const e = t?.entry
  const owned = e ? NEEDS_OWNER.includes(e.kind) : false

  return (
    <Sheet open={!!id} onOpenChange={(o: boolean) => { if (!o) onClose() }}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="pr-6">{e?.title || 'Opening'}</SheetTitle>
          <SheetDescription>
            {e ? `${KIND_LABEL[e.kind]} for ${e.client || 'no client'}, ${e.campaign || 'General'}` : ' '}
          </SheetDescription>
        </SheetHeader>
        {!e ? (
          <div className="flex items-center gap-2 p-5 text-ds-caption">
            <Loader2 className="h-4 w-4 animate-spin" /> Reading it
          </div>
        ) : (
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
            {e.original && (
              <blockquote dir={hasArabic(e.original) ? 'rtl' : 'auto'}
                          className="whitespace-pre-wrap rounded-ds-lg bg-muted/50 p-3 text-ds-caption leading-relaxed">
                <Quote className="mb-1 h-3.5 w-3.5 text-muted-foreground" />
                {e.original}
              </blockquote>
            )}
            {e.body && <p className="whitespace-pre-wrap text-ds-caption">{e.body}</p>}
            <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-1.5 text-ds-caption">
              {e.said_on && (<><dt className="text-muted-foreground">Said on</dt>
                <dd>{SAID_ON_LABEL[e.said_on]}{e.said_at ? `, ${showUae(e.said_at)}` : ''}</dd></>)}
              {e.agreed_by && (<><dt className="text-muted-foreground">Agreed by</dt><dd>{e.agreed_by}</dd></>)}
              <dt className="text-muted-foreground">Logged by</dt>
              <dd>{e.created_by_email ? who(e.created_by_name, e.created_by_email) : 'Moved from Requests'}</dd>
              {e.tags.length > 0 && (<><dt className="text-muted-foreground">Tags</dt>
                <dd>{e.tags.map((g, i) => <span key={i} className="mr-2">#{g.type}: {g.label || g.id}</span>)}</dd></>)}
              {e.wont_do_reason && (<><dt className="text-muted-foreground">Why not</dt><dd>{e.wont_do_reason}</dd></>)}
            </dl>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Owner</Label>
                <Select value={e.owner_id || '__none'} disabled={busy}
                        onValueChange={(v: string) => patch({ owner_id: v === '__none' ? null : v }, 'Owner set')}>
                  <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {!owned && <SelectItem value="__none">Nobody</SelectItem>}
                    {owned && !e.owner_id && <SelectItem value="__none">Nobody yet</SelectItem>}
                    {(opts?.owners || []).map((o) => (
                      <SelectItem key={o.id} value={o.id}>{o.full_name || o.email}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="es-due">Due, UAE time</Label>
                <Input id="es-due" type="datetime-local" className="h-10" disabled={busy}
                       defaultValue={toUaeInput(e.due_at)} key={e.due_at || 'none'}
                       onBlur={(ev) => {
                         const v = ev.target.value
                         if (v !== toUaeInput(e.due_at)) patch({ due_at: v || null }, 'Due time set')
                       }} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <div className="flex flex-wrap gap-1.5">
                {STATUSES.filter((s) => s !== 'wont_do').map((s) => (
                  <Button key={s} size="sm" disabled={busy || e.status === s}
                          variant={e.status === s ? 'default' : 'outline'}
                          onClick={() => patch({ status: s }, STATUS_LABEL[s])}>
                    {STATUS_LABEL[s]}
                  </Button>
                ))}
              </div>
              {e.status !== 'wont_do' && (
                <div className="flex gap-2">
                  <Input value={reason} onChange={(ev) => setReason(ev.target.value)}
                         placeholder="Won't do, because..." className="h-9" />
                  <Button size="sm" variant="outline" disabled={busy || !reason.trim()}
                          onClick={() => patch({ status: 'wont_do', wont_do_reason: reason.trim() }, "Won't do")}>
                    Won&apos;t do
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Thread</Label>
              {t.replies.length === 0 ? (
                <p className="text-ds-caption text-muted-foreground">No replies yet.</p>
              ) : t.replies.map((r) => (
                <div key={r.id} className="rounded-ds-lg bg-muted/30 px-3 py-2">
                  <p dir="auto" className="whitespace-pre-wrap text-ds-caption leading-relaxed">{r.body}</p>
                  <p className="mt-1 text-ds-caption text-muted-foreground">
                    {who(r.actor_name, r.actor_email)} · {showUae(r.created_at)}
                  </p>
                </div>
              ))}
              <Textarea rows={2} value={reply} onChange={(ev) => setReply(ev.target.value)}
                        placeholder="Reply, @mention a colleague" className="text-ds-caption" dir="auto" />
              <div className="flex justify-end">
                <Button size="sm" onClick={sendReply} disabled={busy || !reply.trim()}>Reply</Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5"><NotebookPen className="h-3.5 w-3.5" />History</Label>
              <ul className="space-y-1 text-ds-caption text-muted-foreground">
                {e.from_requests && <li>Moved in from Requests, logged {showUae(e.created_at)}</li>}
                {t.history.map((h, i) => (
                  <li key={i}>
                    {who(h.actor_name, h.actor_email)} {FIELD_WORD[h.field] || `changed ${h.field}`}
                    {h.field === 'status' && h.new_value
                      ? ` to ${STATUS_LABEL[h.new_value as LogStatus] || h.new_value}` : ''}
                    {h.field === 'wont_do_reason' && h.new_value ? `: ${h.new_value}` : ''}
                    {' '}· {showUae(h.created_at)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
