'use client'

/**
 * One review queue for a brand, over every kind of campaign: To review, Changes asked, Approved.
 * The soonest due comes first. A card opens the reviewer at that piece, which moves on to the
 * next one after a decision. No reject button: "Talk to us" raises a request for the team.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Clock, ExternalLink, Loader2, MessageCircle, PenLine, PlayCircle, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useViewOnly } from '@/lib/viewOnly'
import { brandReviewApi, pieceKey, type QueueItem, type ReviewQueue as Queue, type ReviewView } from '@/services/brandReviewApi'

const VIEWS: { id: ReviewView; label: string }[] = [
  { id: 'to_review', label: 'To review' },
  { id: 'changes', label: 'Changes asked' },
  { id: 'approved', label: 'Approved' },
]
const KIND: Record<QueueItem['kind'], string> = { managed: 'Content', app: 'App Campaign', ugc: 'UGC' }
const DAY = 86_400_000

/** "Review by Thu 17:00", "Due today", "2 days late". */
export function windowWords(reviewBy: string | null, now = Date.now()): { text: string; tone: 'calm' | 'today' | 'late' } | null {
  if (!reviewBy) return null
  const due = new Date(reviewBy)
  const dubai = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Dubai' })
  if (due.getTime() < now) {
    const late = Math.max(1, Math.round((now - due.getTime()) / DAY))
    return { text: `${late} day${late === 1 ? '' : 's'} late`, tone: 'late' }
  }
  if (dubai(due) === dubai(new Date(now))) return { text: 'Due today', tone: 'today' }
  const day = due.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'Asia/Dubai' })
  const hour = due.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Dubai' })
  return { text: `Review by ${day} ${hour}`, tone: 'calm' }
}

function Due({ at, className }: { at: string | null; className?: string }) {
  const w = windowWords(at)
  if (!w) return null
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium',
      w.tone === 'late' ? 'bg-destructive/10 text-destructive' : w.tone === 'today' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-muted text-muted-foreground',
      className)}>
      <Clock className="size-3" strokeWidth={2} />{w.text}
    </span>
  )
}

const looksVideo = (u: string | null, t: string | null) => (t ?? '').startsWith('video') || /\.(mp4|mov|webm|m4v)(\?|$)/i.test(u ?? '')
const looksImage = (u: string | null) => /\.(jpe?g|png|webp|gif|heic)(\?|$)/i.test(u ?? '')
const label = (p: QueueItem) => (p.title ? p.title.charAt(0).toUpperCase() + p.title.slice(1) : 'Content')

export function ReviewQueue({ initialItem }: { initialItem?: string | null }) {
  const [view, setView] = useState<ReviewView>('to_review')
  const [data, setData] = useState<Queue | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [openAt, setOpenAt] = useState<number | null>(null)
  const wanted = useRef(initialItem ?? null)

  const load = useCallback(async (v: ReviewView) => {
    setLoading(true)
    try {
      const q = await brandReviewApi.queue(v)
      setData(q)
      setFailure(null)
      if (wanted.current) {
        const i = q.items.findIndex(p => pieceKey(p) === wanted.current)
        if (i >= 0) setOpenAt(i)
        wanted.current = null
      }
    } catch (e: unknown) {
      setFailure(e instanceof Error ? e.message : 'The queue did not load.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load(view) }, [view, load])

  const items = data?.items ?? []
  const counts = data?.counts

  return (
    <div className="flex w-full flex-col gap-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-[30px] font-medium leading-none tracking-[-0.03em]">Review</h1>
          <p className="mt-2 text-sm text-muted-foreground">Everything waiting on you, across every campaign. The soonest due comes first.</p>
        </div>
        {view === 'to_review' && items.length > 0 && (
          <Button onClick={() => setOpenAt(0)} className="rounded-full">
            Start reviewing<ArrowRight className="ml-1.5 size-4" />
          </Button>
        )}
      </header>

      <div role="tablist" className="flex flex-wrap gap-2">
        {VIEWS.map(v => (
          <button key={v.id} role="tab" aria-selected={view === v.id} type="button" onClick={() => setView(v.id)}
            className={cn('inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors',
              view === v.id ? 'border-foreground bg-foreground text-background' : 'bg-card hover:border-foreground/30')}>
            {v.label}
            {counts && <span className={cn('tabular-nums', view === v.id ? 'opacity-70' : 'text-muted-foreground')}>{counts[v.id]}</span>}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-[20px] bg-muted" />)}
        </div>
      ) : failure ? (
        <div className="flex flex-col items-start gap-3 rounded-[20px] border bg-card p-6">
          <p className="m-0 text-sm">{failure}</p>
          <Button variant="outline" size="sm" onClick={() => load(view)}><RefreshCw className="mr-1.5 size-4" />Try again</Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex min-h-[40dvh] flex-col items-center justify-center gap-2 rounded-[20px] border bg-card p-8 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-muted"><Check className="size-6" strokeWidth={1.75} /></span>
          <p className="m-0 text-[17px] font-medium">
            {view === 'to_review' ? "You're all caught up" : view === 'changes' ? 'No changes asked' : 'Nothing approved yet'}
          </p>
          <p className="m-0 text-sm text-muted-foreground">
            {view === 'to_review' ? 'We will put new content here the moment a creator sends it.' : 'Pieces show here once you decide on them.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((p, i) => (
            <button key={pieceKey(p)} type="button" onClick={() => setOpenAt(i)}
              className="group flex flex-col overflow-hidden rounded-[20px] border bg-card text-left transition-colors hover:border-foreground/30">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
                {p.poster_url || looksImage(p.media_url) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={(p.poster_url || p.media_url) as string} alt="" className="size-full object-cover transition-transform group-hover:scale-[1.02]" />
                ) : (
                  <span className="flex size-full items-center justify-center text-muted-foreground"><PlayCircle className="size-8" strokeWidth={1.5} /></span>
                )}
                {view === 'to_review' && <Due at={p.review_by} className="absolute left-2 top-2 bg-card/90 backdrop-blur" />}
              </div>
              <div className="flex flex-col gap-0.5 p-3">
                <span className="truncate text-[13px] font-medium">{p.creator ? `@${p.creator.replace(/^@/, '')}` : label(p)}</span>
                <span className="truncate text-xs text-muted-foreground">{label(p)} · {p.campaign_name}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {openAt !== null && items[openAt] && (
        <Reviewer items={items} index={openAt} view={view}
          onIndex={setOpenAt} onClose={() => setOpenAt(null)}
          onDecided={() => load(view)} />
      )}
    </div>
  )
}

function Reviewer({ items, index, view, onIndex, onClose, onDecided }: {
  items: QueueItem[]; index: number; view: ReviewView
  onIndex: (i: number) => void; onClose: () => void; onDecided: () => void
}) {
  const p = items[index]
  const { scoped, view_only } = useViewOnly()
  const readOnly = scoped || view_only
  const [note, setNote] = useState('')
  const [mode, setMode] = useState<'none' | 'changes' | 'talk'>('none')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [media, setMedia] = useState<{ src: string | null; poster: string | null } | null>(null)
  const done = useRef<Set<string>>(new Set())

  const decidable = view === 'to_review' && !readOnly
  const canChange = decidable && (p.edits_left == null || p.edits_left > 0)

  useEffect(() => {
    setNote(''); setMode('none'); setError(null); setMedia(null)
    let alive = true
    if (p.kind === 'managed') {
      brandReviewApi.playback(p)
        .then(m => { if (alive) setMedia({ src: m.mp4 || m.preview || m.hls, poster: m.poster || p.poster_url }) })
        .catch(() => { if (alive) setMedia({ src: null, poster: p.poster_url }) })
    } else {
      setMedia({ src: p.media_url, poster: p.poster_url })
    }
    return () => { alive = false }
  }, [p])

  const go = useCallback((d: number) => {
    const n = index + d
    if (n >= 0 && n < items.length) onIndex(n)
  }, [index, items.length, onIndex])

  const after = useCallback((msg: string) => {
    done.current.add(pieceKey(p))
    toast.success(msg)
    const next = items.findIndex((x, i) => i > index && !done.current.has(pieceKey(x)))
    if (next >= 0) onIndex(next)
    else { onClose(); onDecided() }
  }, [p, items, index, onIndex, onClose, onDecided])

  const run = useCallback(async (what: 'approve' | 'changes' | 'talk') => {
    if (busy) return
    if (what !== 'approve' && !note.trim()) { setError('Write a short note first.'); return }
    setBusy(true); setError(null)
    try {
      if (what === 'approve') { await brandReviewApi.approve(p); after('Approved') }
      else if (what === 'changes') { await brandReviewApi.requestChanges(p, note.trim()); after('Changes asked') }
      else { await brandReviewApi.talk(p, note.trim()); toast.success('Sent to your account manager'); setMode('none'); setNote('') }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'That did not go through.')
    } finally {
      setBusy(false)
    }
  }, [busy, note, p, after])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT')) return
      if (e.key === 'j') go(1)
      else if (e.key === 'k') go(-1)
      else if (e.key === 'a' && decidable) void run('approve')
      else if (e.key === 'c' && canChange) setMode('changes')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, run, decidable, canChange])

  const isVid = looksVideo(media?.src ?? null, p.media_type) || (p.kind === 'managed' && !!media?.src && !looksImage(media.src))

  return (
    <Dialog open onOpenChange={(v: boolean) => { if (!v) { onClose(); if (done.current.size) onDecided() } }}>
      <DialogContent className="flex h-[100dvh] max-h-[100dvh] w-full max-w-[100vw] flex-col gap-0 overflow-hidden rounded-none p-0 sm:h-[90dvh] sm:max-w-6xl sm:rounded-[24px] md:flex-row">
        <DialogTitle className="sr-only">Review {label(p)}</DialogTitle>
        <div className="relative flex min-h-[45dvh] flex-1 items-center justify-center bg-black">
          {!media ? <Loader2 className="size-6 animate-spin text-white/60" />
            : isVid && media.src ? (
              <video key={media.src} src={media.src} poster={media.poster ?? undefined} controls playsInline autoPlay className="max-h-full max-w-full" />
            ) : media.src && looksImage(media.src) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={media.src} alt="" className="max-h-full max-w-full object-contain" />
            ) : media.poster ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={media.poster} alt="" className="max-h-full max-w-full object-contain" />
            ) : <span className="text-sm text-white/70">No preview here.</span>}
          {media?.src && !isVid && !looksImage(media.src) && (
            <a href={media.src} target="_blank" rel="noreferrer"
              className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-black">
              Open the content<ExternalLink className="size-3.5" />
            </a>
          )}
        </div>

        <aside className="flex w-full flex-col border-l bg-card md:w-[380px]">
          <div className="flex items-center justify-between border-b px-5 py-3 text-xs text-muted-foreground">
            <span className="tabular-nums">{index + 1} of {items.length}</span>
            <span className="flex gap-1">
              <Button variant="ghost" size="icon" className="size-8" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous"><ArrowLeft className="size-4" /></Button>
              <Button variant="ghost" size="icon" className="size-8" onClick={() => go(1)} disabled={index >= items.length - 1} aria-label="Next"><ArrowRight className="size-4" /></Button>
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
            <div className="flex flex-col gap-1">
              <span className="text-[17px] font-medium">{p.creator ? `@${p.creator.replace(/^@/, '')}` : label(p)}</span>
              <span className="text-sm text-muted-foreground">{p.campaign_name}</span>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Deliverable</dt><dd className="m-0">{label(p)}{p.platform ? ` on ${p.platform}` : ''}</dd>
              <dt className="text-muted-foreground">Kind</dt><dd className="m-0">{KIND[p.kind]}</dd>
              {p.version_no && p.version_no > 1 ? <><dt className="text-muted-foreground">Version</dt><dd className="m-0">{p.version_no}</dd></> : null}
              {p.edits_left != null && view === 'to_review' ? <><dt className="text-muted-foreground">Edits</dt><dd className="m-0">{p.edits_left === 0 ? 'No edits left' : `${p.edits_left} edit${p.edits_left === 1 ? '' : 's'} left`}</dd></> : null}
            </dl>
            {view === 'to_review' && <Due at={p.review_by} className="self-start" />}

            {mode !== 'none' && (
              <div className="flex flex-col gap-2">
                <Textarea autoFocus value={note} onChange={e => setNote(e.target.value)} rows={4}
                  placeholder={mode === 'changes' ? 'What should the creator change?' : 'What would you like to talk about?'} />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => run(mode)} disabled={busy || !note.trim()}>
                    {busy ? <Loader2 className="size-4 animate-spin" /> : mode === 'changes' ? 'Send changes' : 'Send to us'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => { setMode('none'); setNote('') }}>Cancel</Button>
                </div>
              </div>
            )}
            {error && <p className="m-0 text-sm text-destructive">{error}</p>}
          </div>

          <div className="flex flex-col gap-2 border-t p-4">
            {readOnly ? (
              <p className="m-0 text-sm text-muted-foreground">This login can look, but not decide.</p>
            ) : decidable ? (
              <>
                <Button className="h-11 rounded-full" onClick={() => run('approve')} disabled={busy}>
                  {busy && mode === 'none' ? <Loader2 className="size-4 animate-spin" /> : <><Check className="mr-1.5 size-4" />Approve</>}
                </Button>
                {canChange ? (
                  <Button variant="outline" className="h-11 rounded-full" onClick={() => setMode('changes')} disabled={busy}>
                    <PenLine className="mr-1.5 size-4" />Request changes
                  </Button>
                ) : null}
              </>
            ) : null}
            {!readOnly && (
              <Button variant={decidable && !canChange ? 'outline' : 'ghost'} className="h-10 rounded-full" onClick={() => setMode('talk')} disabled={busy}>
                <MessageCircle className="mr-1.5 size-4" />Talk to us
              </Button>
            )}
          </div>
        </aside>
      </DialogContent>
    </Dialog>
  )
}

/** How many pieces wait on the brand, over every kind of campaign. null: not known. */
export function useReviewCount(): number | null {
  const [n, setN] = useState<number | null>(null)
  useEffect(() => { brandReviewApi.queue('to_review').then(q => setN(q.counts.to_review)).catch(() => setN(null)) }, [])
  return n
}
