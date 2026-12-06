'use client'

/**
 * Quick log: fast enough to do a minute after a WhatsApp message.
 *
 * Phone first. On a phone it is a full-height sheet: client first, big buttons, then paste.
 * A request, Ask or task cannot be saved without an owner and a UAE due time.
 * Times are read by plain rules ("Tue 15:00", "tomorrow 11:00"); nothing is guessed.
 */

import { useEffect, useMemo, useState } from 'react'
import { Loader2, Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle,
} from '@/components/ui/sheet'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  KIND_HINT, KIND_LABEL, NEEDS_OWNER, SAID_ON_LABEL, logApi, readUaeTime, showUae,
  type LogKind, type LogOptions, type LogTag, type SaidOn, type TagType,
} from '@/services/logApi'
import { cn } from '@/lib/utils'

const KINDS: LogKind[] = ['request', 'ask', 'task', 'note', 'decision']
const SAID: SaidOn[] = ['client_whatsapp', 'team_whatsapp', 'call', 'meeting', 'email', 'in_person']
const TAG_TYPES: TagType[] = ['creator', 'proposal', 'booking', 'invoice']
const NONE = '__none'

/** Arabic reads right to left; the pasted original keeps its own direction. */
const hasArabic = (s: string) => /[؀-ۿ]/.test(s)

function useIsPhone() {
  const [phone, setPhone] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)')
    const on = () => setPhone(mq.matches)
    on(); mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return phone
}

function Chip({ on, children, onClick, className }: {
  on: boolean; children: React.ReactNode; onClick: () => void; className?: string
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
            className={cn('min-h-11 rounded-full border px-4 text-ds-label transition-colors',
                          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
                          'focus-visible:outline-primary',
                          on ? 'border-transparent bg-foreground text-background'
                             : 'bg-background hover:bg-muted', className)}>
      {children}
    </button>
  )
}

export function QuickLog({
  open, onOpenChange, onSaved, clientId, campaignId, initialText,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSaved?: () => void
  /** Already filled in when opened from a client or campaign page. */
  clientId?: string
  campaignId?: string
  initialText?: string
}) {
  const phone = useIsPhone()
  const [opts, setOpts] = useState<LogOptions | null>(null)
  const [kind, setKind] = useState<LogKind>('request')
  const [client, setClient] = useState('')
  const [campaign, setCampaign] = useState('')
  const [title, setTitle] = useState('')
  const [original, setOriginal] = useState('')
  const [owner, setOwner] = useState('')
  const [dueText, setDueText] = useState('')
  const [saidOn, setSaidOn] = useState<SaidOn | ''>('')
  const [labels, setLabels] = useState<string[]>([])
  const [tags, setTags] = useState<LogTag[]>([])
  const [tagType, setTagType] = useState<TagType>('creator')
  const [tagText, setTagText] = useState('')
  const [agreedBy, setAgreedBy] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setKind('request'); setClient(clientId || ''); setCampaign(campaignId || '')
    setTitle(''); setOriginal(initialText || ''); setOwner(''); setDueText('')
    setSaidOn(''); setLabels([]); setTags([]); setTagText(''); setAgreedBy('')
  }, [open, clientId, campaignId, initialText])

  // Options, and the client's campaigns once a client is picked.
  useEffect(() => {
    if (!open) return
    logApi.options(client || undefined)
      .then((o) => { setOpts(o); if (!owner && o.me && kind !== 'note') setOwner(o.me) })
      .catch(() => toast.error('Could not read clients and owners'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, client])

  const due = useMemo(() => readUaeTime(dueText), [dueText])
  const needsOwner = NEEDS_OWNER.includes(kind)
  const ready = !!client && !!title.trim() && (!needsOwner || (!!owner && !!due))
    && (!dueText || !!due)

  const addTag = () => {
    const t = tagText.trim().replace(/^[#@]/, '')
    if (!t) return
    setTags((v) => [...v, { type: tagType, id: null, label: t }])
    setTagText('')
  }

  const save = async () => {
    if (!ready) return
    setBusy(true)
    try {
      await logApi.create({
        kind, client_id: client, campaign_id: campaign || null, title: title.trim(),
        original: original.trim() || null, owner_id: owner || null, due_at: due,
        said_on: saidOn || null, said_at: saidOn ? new Date().toISOString() : null,
        labels, tags, agreed_by: kind === 'decision' ? agreedBy.trim() || null : null,
      })
      toast.success('Logged')
      onOpenChange(false)
      onSaved?.()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not log it')
    } finally { setBusy(false) }
  }

  const quickTimes = [
    { label: 'Today 17:00', v: 'today 17:00' },
    { label: 'Tomorrow 11:00', v: 'tomorrow 11:00' },
    { label: 'Tomorrow 17:00', v: 'tomorrow 17:00' },
  ]

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={phone ? 'bottom' : 'right'}
                    className={cn('flex flex-col gap-0 p-0',
                                  phone ? 'h-[100dvh]' : 'w-full sm:max-w-lg')}>
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle>Quick log</SheetTitle>
          <SheetDescription>What was said, who owns it, by when (UAE time).</SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <div className="space-y-2">
            <Label>Client</Label>
            <Select value={client || undefined}
                    onValueChange={(v: string) => { setClient(v); setCampaign('') }}>
              <SelectTrigger className="h-12 text-base"><SelectValue placeholder="Pick the client" /></SelectTrigger>
              <SelectContent>
                {(opts?.clients || []).map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {client && (
            <div className="space-y-2">
              <Label>Campaign</Label>
              <Select value={campaign || NONE} onValueChange={(v: string) => setCampaign(v === NONE ? '' : v)}>
                <SelectTrigger className="h-12 text-base"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>General</SelectItem>
                  {(opts?.campaigns || []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Kind</Label>
            <div className="flex flex-wrap gap-2">
              {KINDS.map((k) => (
                <Chip key={k} on={kind === k} onClick={() => setKind(k)}>{KIND_LABEL[k]}</Chip>
              ))}
            </div>
            <p className="text-ds-caption text-muted-foreground">{KIND_HINT[kind]}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ql-title">What it is</Label>
            <Input id="ql-title" className="h-12 text-base" value={title}
                   onChange={(e) => setTitle(e.target.value)}
                   placeholder={kind === 'ask' ? 'Need: ... My take: ...' : 'In a line'} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ql-orig">The original words</Label>
            <Textarea id="ql-orig" rows={4} value={original}
                      dir={hasArabic(original) ? 'rtl' : 'auto'}
                      onChange={(e) => setOriginal(e.target.value)}
                      placeholder="Paste the message as it was said" className="text-base" />
          </div>

          <div className="space-y-2">
            <Label>Said on</Label>
            <div className="flex flex-wrap gap-2">
              {SAID.map((s) => (
                <Chip key={s} on={saidOn === s} onClick={() => setSaidOn(saidOn === s ? '' : s)}>
                  {SAID_ON_LABEL[s]}
                </Chip>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Owner{needsOwner ? '' : ' (optional)'}</Label>
            <Select value={owner || NONE} onValueChange={(v: string) => setOwner(v === NONE ? '' : v)}>
              <SelectTrigger className="h-12 text-base"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Nobody yet</SelectItem>
                {(opts?.owners || []).map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.full_name || o.email}{o.id === opts?.me ? ' (me)' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ql-due">Due, UAE time{needsOwner ? '' : ' (optional)'}</Label>
            <div className="flex flex-wrap gap-2">
              {quickTimes.map((q) => (
                <Chip key={q.v} on={dueText === q.v} onClick={() => setDueText(q.v)}>{q.label}</Chip>
              ))}
            </div>
            <Input id="ql-due" className="h-12 text-base" value={dueText}
                   onChange={(e) => setDueText(e.target.value)}
                   placeholder="Tue 15:00, tomorrow 11:00" />
            {dueText && (
              <p className={cn('text-ds-caption',
                               due ? 'text-muted-foreground' : 'text-[var(--tone-bad-ink)]')}>
                {due ? showUae(`${due}:00+04:00`) : 'Not a time I can read. Try "Tue 15:00".'}
              </p>
            )}
          </div>

          {kind === 'decision' && (
            <div className="space-y-2">
              <Label htmlFor="ql-agreed">Agreed by</Label>
              <Input id="ql-agreed" className="h-12 text-base" value={agreedBy}
                     onChange={(e) => setAgreedBy(e.target.value)} />
            </div>
          )}

          {!!opts?.labels.length && (
            <div className="space-y-2">
              <Label>Labels</Label>
              <div className="flex flex-wrap gap-2">
                {opts.labels.map((l) => (
                  <Chip key={l} on={labels.includes(l)}
                        onClick={() => setLabels((v) => v.includes(l) ? v.filter((x) => x !== l) : [...v, l])}>
                    #{l}
                  </Chip>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Tag records</Label>
            <div className="flex gap-2">
              <Select value={tagType} onValueChange={(v: string) => setTagType(v as TagType)}>
                <SelectTrigger className="h-11 w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TAG_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input className="h-11" value={tagText} onChange={(e) => setTagText(e.target.value)}
                     onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                     placeholder="Handle or number" />
              <Button type="button" variant="outline" className="h-11" onClick={addTag}
                      aria-label="Add tag"><Plus className="h-4 w-4" /></Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t, i) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-ds-caption">
                    #{t.type}: {t.label}
                    <button type="button" aria-label="Remove tag"
                            onClick={() => setTags((v) => v.filter((_, j) => j !== i))}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <SheetFooter className="border-t px-5 py-4">
          {needsOwner && (!owner || !due) && (
            <p className="text-ds-caption text-muted-foreground">
              A {KIND_LABEL[kind].toLowerCase()} needs an owner and a due time.
            </p>
          )}
          <Button className="h-12 w-full text-base" onClick={save} disabled={busy || !ready}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Log it
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
