'use client'

/** Six funnels, each drawn top to bottom: what starts it, who is kept out, every email, how it ends. */

import * as React from 'react'
import { ChevronDown, Mail, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Panel, Row } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { useConfirm } from '@/components/console/confirm'
import { marketingApi as api, type Funnel } from '@/services/marketingApi'
import { cn } from '@/lib/utils'
import { Act, Chip, day, EmailFrame, many, time, useAct, useFit, useLoad, type Go } from './kit'

export function Funnels({ go }: { go: Go }) {
  const { data: d, failed, reload } = useLoad(api.funnels)
  const [open, setOpen] = React.useState('')
  const { busy, act } = useAct()
  return (
    <ReadState failed={failed} loading={!d && !failed} empty={false} what="the funnels" onRetry={reload} skeleton={<Skeleton className="h-72 w-full rounded-ds-xl" />}>
      {d && <div className="space-y-ds-5">
        <p className="max-w-2xl text-[15px] text-muted-foreground">Emails that answer something a brand just did. They practise first: we record who would have been emailed, and send nothing.</p>
        <div className="grid gap-3">{d.funnels.map((f) => <One key={f.key} f={f} open={open === f.key} toggle={() => setOpen(open === f.key ? '' : f.key)} reload={reload} go={go} />)}</div>
        {d.held.length > 0 && <Panel title="Held for you" description="They may be clients or business development's contacts, so nothing was sent." flush>
          {d.held.map((h) => <Row key={h.id} tone="warn" title={h.company || h.email} meta={`${h.funnel_name}. ${h.reason}`} actions={<>
            <Act size="sm" variant="outline" busy={busy === h.id} onClick={async () => { await act(h.id, async () => { await api.match(h.contact_id, 'out'); await api.stopRun(h.id) }, 'Kept out'); await reload() }}>Keep out</Act>
            <Act size="sm" variant="ghost" busy={busy === h.id} onClick={async () => { await act(h.id, () => api.match(h.contact_id, 'allow'), 'They can get emails'); await reload() }}>Not the same</Act></>} />)}
        </Panel>}
        {d.tomorrow.length > 0 && <Panel title="Going out next" flush>
          {d.tomorrow.map((t) => <Row key={t.id} title={t.company || t.email} meta={`${t.funnel_name}: ${t.what}. ${day(t.next_at)}, ${time(t.next_at)}${t.practice ? '. Practice only' : ''}`}
            actions={<Act size="sm" variant="outline" busy={busy === t.id} onClick={async () => { await act(t.id, () => api.stopRun(t.id), 'Stopped'); await reload() }}>Stop this one</Act>} />)}
        </Panel>}
      </div>}
    </ReadState>
  )
}

const STATE = { practice: 'Practising', on: 'On', paused: 'Paused' }
function One({ f, open, toggle, reload, go }: { f: Funnel; open: boolean; toggle: () => void; reload: () => Promise<void>; go: Go }) {
  const { busy, act } = useAct()
  const confirm = useConfirm()
  const [step, setStep] = React.useState<number | null>(null)
  const mails = f.steps.filter((s) => s.kind === 'mail').length
  const run = async (key: string, fn: () => Promise<unknown>, done: string) => { await act(key, fn, done); await reload() }
  const turnOn = async () => {
    const ok = await confirm({ kind: 'routine', title: `Turn on ${f.name}?`, confirmLabel: 'Turn it on',
      body: `${mails ? 'These emails will send by themselves from now on' : 'Business development will get deal cards from now on'}. Only new people start it, nobody from before.${f.practice_done ? '' : ` Its practice week runs until ${day(f.practice_until)}.`}` })
    if (ok) await run('on', () => api.switchFunnel(f.key, 'on'), `${f.name} is on`)
  }
  return (
    <article className="overflow-hidden rounded-ds-2xl border bg-card">
      <button type="button" aria-expanded={open} onClick={toggle} className="flex w-full items-center gap-4 p-5 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        <span className="min-w-0 flex-1"><b className="block text-[15px] font-semibold">{f.name}</b><span className="block text-sm text-muted-foreground">{mails ? many(mails, 'email', 'emails') : 'No emails, a person calls'}. {f.in_it ? `${f.in_it} in it now` : f.start[0]}</span></span>
        {f.to_approve > 0 && <Chip tone="warn">{f.to_approve} to approve</Chip>}<Chip tone={f.state === 'on' ? 'good' : 'plain'}>{STATE[f.state]}</Chip>
        <ChevronDown className={cn('size-5 shrink-0 transition-transform', open && 'rotate-180')} />
      </button>
      {open && <div className="border-t p-5 md:p-7">
        <div className="mb-7 flex flex-wrap items-center gap-2">
          {f.to_approve > 0 && <Act busy={busy === 'ok'} onClick={() => run('ok', () => api.approveFunnel(f.key), 'All approved')}>Approve {f.to_approve === 1 ? 'the email' : `all ${f.to_approve} emails`}</Act>}
          {f.state !== 'on' && f.to_approve === 0 && <Act busy={busy === 'on'} onClick={turnOn}>Turn it on</Act>}
          {f.state === 'on' && <Act variant="outline" busy={busy === 'off'} onClick={() => run('off', () => api.switchFunnel(f.key, 'paused'), 'Paused')}>Pause</Act>}
          <span className="text-sm text-muted-foreground">{f.state === 'practice' ? `Practice until ${day(f.practice_until)}. ${f.practised ? `${many(f.practised, 'email', 'emails')} would have gone.` : 'Nobody has started it yet.'}` : `${many(f.sent, 'email', 'emails')} sent.`}</span>
        </div>
        <ol className="grid">
          <Step mark="start" title={f.start[0]} line={f.start[1]} />
          <Step mark="gate" title={f.gate} line="If yes, we hold it and show you." />
          {f.steps.map((s, i) => (
            <Step key={i} mark={s.kind} wait={s.wait} title={s.title} line={s.line} here={s.here} exit={s.exit}
              action={s.email_id && <Button size="sm" variant="outline" aria-expanded={step === i} onClick={() => setStep(step === i ? null : i)}>{step === i ? 'Close' : 'Read it'}</Button>}
              state={s.kind === 'mail' ? (s.approved ? <Chip tone="good">Approved</Chip> : <Chip tone="warn">To approve</Chip>) : undefined}>
              {step === i && s.email_id && <Read id={s.email_id} approved={s.approved} edit={() => go('email', { email: s.email_id! })} done={reload} />}
            </Step>
          ))}
          <Step mark="end" title="End" line={f.end} last />
        </ol>
      </div>}
    </article>
  )
}

function Step({ mark, title, line, wait, here, exit, action, state, children, last }: { mark: 'start' | 'gate' | 'mail' | 'team' | 'end'; title: string; line?: string; wait?: string; here?: number; exit?: string | null; action?: React.ReactNode; state?: React.ReactNode; children?: React.ReactNode; last?: boolean }) {
  return (
    <li className="grid grid-cols-[44px_minmax(0,1fr)] gap-4">
      <div className="flex flex-col items-center"><span className={cn('grid size-11 place-items-center', mark === 'gate' ? 'rotate-45 scale-[.62] rounded-lg border-2 border-foreground' : 'rounded-full', mark === 'mail' ? 'bg-[#1D3E1F] text-white' : mark === 'team' ? 'bg-foreground text-background' : mark !== 'gate' && 'bg-muted')}>
        {mark === 'mail' ? <Mail className="size-5" /> : mark === 'team' ? <Users className="size-5" /> : mark !== 'gate' ? <span className="size-2.5 rounded-full bg-foreground" /> : null}</span>
        {!last && <span className="w-px flex-1 bg-border" />}</div>
      <div className={cn('min-w-0', !last && 'pb-8')}>
        {wait && <span className="text-xs font-medium text-muted-foreground">{wait}</span>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2"><b className="text-[15px] font-semibold">{title}</b>{state}{!!here && <span className="text-sm">{here} here</span>}<span className="ml-auto">{action}</span></div>
        {line && <p className="mt-0.5 text-sm text-muted-foreground">{line}</p>}
        {exit && <p className="mt-2 text-[13px] text-muted-foreground">Leaves early: {exit.charAt(0).toLowerCase() + exit.slice(1)}</p>}
        {children}
      </div>
    </li>
  )
}

function Read({ id, approved, edit, done }: { id: string; approved: boolean; edit: () => void; done: () => Promise<void> }) {
  const { data: e, failed, reload } = useLoad(() => api.email(id), [id])
  const { busy, act } = useAct()
  const { ref, scale } = useFit(600)
  return (
    <div className="mt-4"><ReadState failed={failed} loading={!e && !failed} empty={false} what="this email" onRetry={reload} skeleton={<Skeleton className="h-80 w-full rounded-ds-xl" />}>
      {e && <div className="grid max-w-[600px] gap-4">
        <p className="text-sm"><b className="block font-semibold">{e.subject}</b><span className="text-muted-foreground">{e.preview}</span></p>
        <div ref={ref} className="overflow-hidden rounded-2xl bg-[#F6F5F1]"><EmailFrame html={e.html} scale={scale} title={e.subject} /></div>
        <div className="flex gap-2">{approved ? <Act variant="outline" busy={busy === 'b'} onClick={async () => { await act('b', () => api.act(id, 'back'), 'Back to a draft. Its funnel is paused'); await done() }}>Take back</Act> : <Act busy={busy === 'a'} onClick={async () => { await act('a', () => api.act(id, 'approve'), 'Approved'); await done() }}>Approve</Act>}<Button variant="outline" onClick={edit}>Edit</Button></div>
      </div>}
    </ReadState></div>
  )
}
