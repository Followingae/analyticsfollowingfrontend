'use client'

/**
 * The stories in a newsletter, and the article behind each one. Write it, open it as the real page
 * on our website with a private link, change it, then publish. The email points to it once it is live.
 */

import * as React from 'react'
import { toast } from 'sonner'
import { ExternalLink, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { marketingApi as api, type Article, type Content, type Drawn, type Studio as Kit } from '@/services/marketingApi'
import { Act, Chip, Field, SELECT, sky, useAct } from './kit'

type P = { kit: Kit; c: Content; drawn: Drawn | null; emailId?: string; change: (x: Partial<Content>) => void; refresh: () => void }

export function Articles({ kit, c, drawn, emailId, change, refresh }: P) {
  const left = kit.stories.filter((s) => !c.reads.some((r) => r[4] === s[4]))
  const set = (reads: string[][]) => change({ reads, sec: reads.length && !c.sec.includes('reads') ? [...c.sec, 'reads'] : c.sec })
  return (
    <div className="grid gap-5">
      <Write label="Article for this whole email" hint={emailId ? undefined : 'Save the email first, then write its article.'} off={!emailId || !kit.ai} a={emailId ? drawn?.articles[`email:${emailId}`] : undefined}
        write={() => api.writeArticle(c, emailId)} refresh={refresh} kit={kit} />
      {c.reads.map((r, i) => (
        <div key={r[4]} className="grid gap-3 border-t pt-5">
          <div className="flex items-start gap-3">
            <img src={sky(r[5])} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1"><b className="block text-sm font-semibold leading-snug">{r[1]}</b><a href={r[4]} target="_blank" rel="noreferrer" className="text-xs text-muted-foreground underline underline-offset-2">{r[3]}</a></div>
            <button type="button" aria-label={`Remove the story ${r[1]}`} onClick={() => set(c.reads.filter((_, j) => j !== i))} className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="size-4" /></button>
          </div>
          <select className={SELECT} aria-label={`Picture for ${r[1]}`} value={r[5]} onChange={(e) => set(c.reads.map((x, j) => j === i ? [...x.slice(0, 5), e.target.value, x[6] || ''] : x))}>{kit.pictures.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}</select>
          <Write label="Our article" off={!kit.ai} a={drawn?.articles[r[4]]} write={() => api.writeArticle(c, emailId, i)} refresh={refresh} kit={kit} />
        </div>
      ))}
      {c.reads.length < 3 && left.length > 0 && <select className={SELECT} aria-label="Add a story" value="" onChange={(e) => { const s = left[Number(e.target.value)]; if (s) set([...c.reads, s]) }}><option value="">Add a news story</option>{left.map((s, i) => <option key={s[4]} value={i}>{s[1]}</option>)}</select>}
    </div>
  )
}

function Write({ label, hint, off, a, write, refresh, kit }: { label: string; hint?: string; off: boolean; a?: Article; write: () => Promise<{ flags: string[]; article: Article }>; refresh: () => void; kit: Kit }) {
  const [open, setOpen] = React.useState<Article | null>(null)
  const [flags, setFlags] = React.useState<string[]>([])
  const { busy, act } = useAct()
  const part = (x: Partial<Article['parts']>) => setOpen((o) => o && { ...o, parts: { ...o.parts, ...x } })
  const go = async () => {
    const r = await act('w', write)
    if (!r) return
    setFlags(r.flags); setOpen(null); refresh()
    toast.success('The article is written. Open the preview to read it.')
  }
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2"><b className="text-sm font-semibold">{label}</b>{a && <Chip tone={a.status === 'live' ? 'good' : 'warn'}>{a.status === 'live' ? 'Published' : 'Draft'}</Chip>}</div>
      {a && <p className="text-sm leading-snug text-muted-foreground">{a.title}</p>}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {a && <Button asChild size="sm"><a href={a.url} target="_blank" rel="noreferrer">{a.status === 'live' ? 'Open the page' : 'Preview the page'}<ExternalLink className="size-3.5" /></a></Button>}
        {a?.status !== 'live' && <Act size="sm" variant={a ? 'outline' : 'default'} busy={busy === 'w'} disabled={off || !!busy} onClick={go}>{busy === 'w' ? 'Writing the article' : a ? 'Write it again' : 'Write the article'}</Act>}
        {a && <Act size="sm" variant="outline" busy={busy === 'o'} aria-expanded={!!open} onClick={async () => { if (open) return setOpen(null); const x = await act('o', () => api.article(a.id)); if (x) setOpen(x) }}>{open ? 'Close' : 'Edit'}</Act>}
        {a && <Act size="sm" variant="outline" busy={busy === 'p'} onClick={async () => { if (await act('p', () => api.publishArticle(a.id, a.status !== 'live'), a.status === 'live' ? 'Taken off the website' : 'Published. The email now opens it')) refresh() }}>{a.status === 'live' ? 'Take it down' : 'Publish'}</Act>}
      </div>
      {flags.length > 0 && <ul className="grid gap-1 text-sm">{flags.map((f) => <li key={f}>{f}</li>)}</ul>}
      {open && <form className="grid gap-3 rounded-xl bg-muted/60 p-4" onSubmit={async (e) => { e.preventDefault(); const x = await act('s', () => api.saveArticle(open.id, open), 'Saved'); if (x) { setOpen(null); refresh() } }}>
        <Field label="Title"><Input value={open.title} maxLength={120} onChange={(e) => setOpen({ ...open, title: e.target.value })} /></Field>
        <Field label="One line under it"><Textarea value={open.excerpt} maxLength={300} rows={2} onChange={(e) => setOpen({ ...open, excerpt: e.target.value })} /></Field>
        <Field label="Picture"><select className={SELECT} value={open.pic} onChange={(e) => setOpen({ ...open, pic: e.target.value })}>{kit.pictures.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}</select></Field>
        <Field label="What happened"><Textarea value={open.parts.lead} maxLength={320} rows={2} onChange={(e) => part({ lead: e.target.value })} /></Field>
        {open.parts.steps.map((s, i) => { const set = (k: number, v: string) => part({ steps: open.parts.steps.map((x, j) => j === i ? x.map((y, z) => z === k ? v : y) : x) }); return (
          <fieldset key={i} className="grid gap-2 border-t pt-3"><legend className="text-sm font-medium">Step {i + 1}</legend>
            <div className="flex items-center gap-2"><img src={sky(s[2])} alt="" className="h-10 w-14 shrink-0 rounded-md object-cover" /><select className={SELECT} aria-label={`Picture for step ${i + 1}`} value={s[2]} onChange={(e) => set(2, e.target.value)}>{kit.pictures.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}</select></div>
            <Input aria-label={`Step ${i + 1}`} value={s[0]} maxLength={60} onChange={(e) => set(0, e.target.value)} />
            <Textarea aria-label={`Example for step ${i + 1}`} value={s[1]} maxLength={170} rows={2} onChange={(e) => set(1, e.target.value)} />
          </fieldset>) })}
        <Field label="Message to copy"><Textarea value={open.parts.copy} maxLength={320} rows={3} onChange={(e) => part({ copy: e.target.value })} /></Field>
        <div><Act type="submit" size="sm" busy={busy === 's'}>Save</Act></div>
      </form>}
    </div>
  )
}
