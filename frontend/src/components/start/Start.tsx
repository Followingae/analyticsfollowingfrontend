'use client'

/**
 * The first five minutes. Two questions: the brand's Instagram, and what they need.
 * A campaign goes to biz dev. Doing it themselves ends with a running report. A creator goes to the app.
 */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, BarChart3, Check, Loader2, Megaphone, Smartphone } from 'lucide-react'
import { AuroraBorder } from '@/components/ss/mf'
import { ssFont } from '@/components/ss/ui'
import { ssApi, type StartNeed } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { Pay, REPORT } from './Pay'

export const BTN = 'inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-6 text-[15px] font-semibold text-[var(--bg)] transition-transform hover:scale-[1.02] active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:hover:scale-100'
export const BOX = 'w-full rounded-[18px] border border-[var(--line)] bg-[var(--bg)] px-4 text-[16px] text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--mute)] focus:border-[var(--ink)]'
const BUDGETS = [['under_10', 'Under ⃃10,000'], ['10_30', '⃃10,000 to ⃃30,000'], ['30_100', '⃃30,000 to ⃃100,000'], ['over_100', 'Over ⃃100,000'], ['unsure', 'Not sure yet']] as const
const APPS = [['App Store', 'https://apps.apple.com/app/id6784258123'], ['Google Play', 'https://play.google.com/store/apps/details?id=ae.following.creators']] as const

type View = 'ask' | 'campaign' | 'sent' | 'self' | 'run' | 'creator'
export interface Picked { plan: string | null; topup: string | null; interval: 'monthly' | 'annual' }
const clean = (v: string) => v.trim().toLowerCase().replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/^@/, '').split(/[/?]/)[0]
const valid = (h: string) => /^[a-z0-9._]{1,30}$/.test(h)
export const say = (e: unknown, or: string) => e instanceof Error && e.message ? e.message : or

export function Start() {
  const qc = useQueryClient()
  const st = useQuery({ queryKey: ['ss', 'start'], queryFn: ssApi.start.get, staleTime: 0 })
  const [view, setView] = React.useState<View>('ask')
  const [handle, setHandle] = React.useState('')
  const [err, setErr] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<StartNeed | null>(null)
  const [pick, setPick] = React.useState<Picked>({ plan: null, topup: null, interval: 'monthly' })

  React.useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    setPick({ plan: p.get('plan'), topup: p.get('topup'), interval: p.get('interval') === 'annual' ? 'annual' : 'monthly' })
    if (p.get('step') === 'run') setView('run')
    else if (p.get('step') === 'pay') setView('self')
    else if (p.get('need') === 'campaign') setView('campaign')
  }, [])
  const kept = st.data?.instagram
  React.useEffect(() => { if (kept) setHandle((h) => h || kept) }, [kept])
  const short = React.useCallback(() => setView('self'), [])

  const choose = async (need: StartNeed, extra: { goal?: string; budget?: string; when?: string } = {}) => {
    const h = clean(handle)
    if (need !== 'creator' && !valid(h)) { setErr("Add your brand's Instagram first"); document.getElementById('ig')?.focus(); return }
    setErr(null); setBusy(need)
    try {
      await ssApi.start.save({ need, instagram: need === 'creator' ? undefined : h, ...extra })
      void qc.invalidateQueries({ queryKey: ['ss'] })
      setHandle(h)
      setView(need === 'campaign' ? 'sent' : need)
    } catch (e) { setErr(say(e, 'That did not save. Please try again.')) } finally { setBusy(null) }
  }
  const back = <button type="button" onClick={() => { setErr(null); setView('ask') }} className="inline-flex w-fit items-center gap-2 text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]"><ArrowLeft className="size-4" />Back</button>
  const igField = (
    <label className="grid gap-2 text-[15px] font-semibold" htmlFor="ig">Your brand&apos;s Instagram
      <span className={cn(BOX, 'flex h-14 items-center', err && !valid(clean(handle)) && 'border-[#c23b2e]')}>
        <span className="text-[var(--mute)]">@</span>
        <input id="ig" value={handle} onChange={(e) => { setHandle(e.target.value.replace(/^@/, '')); setErr(null) }} onBlur={() => setHandle((h) => clean(h))} placeholder="yourbrand"
          autoCapitalize="off" autoCorrect="off" spellCheck={false} className="h-full w-full bg-transparent pl-1 font-medium outline-none" />
      </span>
    </label>
  )
  const problem = err && <p role="alert" className="m-0 text-[14px] font-semibold text-[#c23b2e]">{err}</p>

  return (
    <div className={cn(ssFont.variable, 'ss min-h-[100dvh] overflow-x-clip !bg-[var(--stage)]')}>
      <header className="mx-auto flex max-w-[920px] items-center justify-between px-5 py-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/followinglogo.svg" alt="Following" className="h-5 w-auto dark:hidden" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/Following Logo Dark Mode.svg" alt="Following" className="hidden h-5 w-auto dark:block" />
        <Link href="/dashboard" onClick={() => sessionStorage.setItem('start-later', '1')} className="text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">Look around first</Link>
      </header>

      <main key={view} className="mx-auto grid max-w-[920px] gap-8 px-5 pb-20 pt-6 animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none sm:pt-10">
        {view === 'ask' && <>
          <h1 className="disp m-0 text-[40px] font-bold leading-[1.02] tracking-[-.035em] sm:text-[54px]">What do you need?</h1>
          <div className="max-w-[460px]">{igField}</div>
          {problem}
          <div className="grid gap-4 sm:grid-cols-2">
            <AuroraBorder className="sm:col-span-2">
              <button type="button" onClick={() => setView('campaign')} className="group flex w-full flex-wrap items-center gap-6 rounded-[28px] bg-[var(--lime)] p-7 text-left text-[#111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111] sm:p-9">
                <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[#111] text-[#d7f25c]"><Megaphone className="size-6" strokeWidth={1.8} /></span>
                <span className="min-w-0 flex-1"><span className="disp block text-[30px] font-bold leading-tight tracking-[-.03em] sm:text-[36px]">Run a campaign for me</span>
                  <span className="mt-1 block text-[16px] font-medium text-[#111]/70">Send a short brief. Our team replies within 1 working day.</span></span>
                <ArrowRight className="size-7 transition-transform group-hover:translate-x-1.5" strokeWidth={1.8} />
              </button>
            </AuroraBorder>
            <Choice icon={BarChart3} title="I'll do it myself" line="Start with a report on your own Instagram, then find creators who fit." busy={busy === 'self'} onClick={() => void choose('self')} />
            <Choice icon={Smartphone} title="I'm a creator" line="Get paid work from brands in the creator app." busy={busy === 'creator'} onClick={() => void choose('creator')} />
          </div>
        </>}

        {view === 'campaign' && <Campaign back={back} ig={igField} problem={problem} busy={busy === 'campaign'} onSend={(x) => void choose('campaign', x)} />}

        {view === 'sent' && <Done title="Your brief is with our team" line="We reply by email within 1 working day with creators and a price.">
          <button type="button" onClick={() => setView('self')} className={BTN}>Get a report while you wait<ArrowRight className="size-4" /></button>
          <Link href="/dashboard" className="inline-flex h-12 items-center rounded-full px-4 text-[15px] font-semibold">Go to your dashboard</Link>
        </Done>}

        {view === 'self' && <Pay back={back} pick={pick} handle={handle || kept || ''} onReady={() => setView('run')} />}
        {view === 'run' && <Run handle={handle || kept || ''} loading={st.isLoading} onShort={short} />}

        {view === 'creator' && <Done icon={Smartphone} title="Your work is in the creator app" line="Brands send you paid jobs there. Sign up with your Instagram and you are set.">
          {APPS.map(([l, u]) => <a key={l} href={u} target="_blank" rel="noopener noreferrer" className={BTN}>{l}<ArrowRight className="size-4" /></a>)}
          <button type="button" onClick={() => setView('ask')} className="inline-flex h-12 items-center rounded-full px-4 text-[15px] font-semibold">I&apos;m a brand</button>
        </Done>}
      </main>
    </div>
  )
}

function Choice({ icon: I, title, line, busy, onClick }: { icon: typeof Check; title: string; line: string; busy: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={busy} onClick={onClick} className="card group grid content-between gap-8 p-7 text-left transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="flex items-center justify-between"><I className="size-6" strokeWidth={1.75} />{busy ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5 text-[var(--mute)] transition-transform group-hover:translate-x-1" strokeWidth={1.8} />}</span>
      <span><span className="disp block text-[24px] font-bold tracking-[-.025em]">{title}</span><span className="mt-1 block text-[15px] leading-snug text-[var(--mute)]">{line}</span></span>
    </button>
  )
}

export function Done({ icon: I = Check, title, line, children }: { icon?: typeof Check; title: string; line: string; children: React.ReactNode }) {
  return (
    <div className="grid justify-items-start gap-6 pt-8">
      <span className="grid size-16 place-items-center rounded-full bg-[var(--lime)] text-[#111]"><I className="size-7" strokeWidth={2} /></span>
      <div><h1 className="disp m-0 max-w-[16ch] text-[38px] font-bold leading-[1.04] tracking-[-.035em] sm:text-[50px]">{title}</h1><p className="m-0 mt-4 max-w-[46ch] text-[17px] leading-relaxed text-[var(--mute)]">{line}</p></div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

function Campaign({ back, ig, problem, busy, onSend }: { back: React.ReactNode; ig: React.ReactNode; problem: React.ReactNode; busy: boolean; onSend: (x: { goal: string; budget?: string; when?: string }) => void }) {
  const [goal, setGoal] = React.useState('')
  const [budget, setBudget] = React.useState<string>()
  const [when, setWhen] = React.useState('')
  return (
    <form className="grid max-w-[640px] gap-7" onSubmit={(e) => { e.preventDefault(); onSend({ goal, budget, when: when.trim() || undefined }) }}>
      {back}
      <h1 className="disp m-0 text-[38px] font-bold leading-[1.04] tracking-[-.035em] sm:text-[48px]">Tell us about the campaign</h1>
      {ig}
      <label className="grid gap-2 text-[15px] font-semibold">What is it for?
        <textarea value={goal} onChange={(e) => setGoal(e.target.value)} maxLength={1000} rows={4} placeholder="Our new branch opens in Dubai Marina and we want families to visit" className={cn(BOX, 'resize-none py-3.5 font-medium leading-relaxed')} /></label>
      <fieldset className="m-0 grid gap-2 border-0 p-0"><legend className="mb-2 p-0 text-[15px] font-semibold">Budget</legend>
        <div className="flex flex-wrap gap-2">{BUDGETS.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={budget === k} onClick={() => setBudget(budget === k ? undefined : k)}
            className={cn('h-11 rounded-full border px-4 text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', budget === k ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)]')}>{l}</button>))}</div></fieldset>
      <label className="grid gap-2 text-[15px] font-semibold">When?
        <input value={when} onChange={(e) => setWhen(e.target.value)} maxLength={60} placeholder="Mid January" className={cn(BOX, 'h-14 max-w-[300px] font-medium')} /></label>
      {problem}
      <button type="submit" disabled={busy || !goal.trim()} className={cn(BTN, 'justify-self-start')}>{busy ? <Loader2 className="size-4 animate-spin" /> : <>Send to our team<ArrowRight className="size-4" /></>}</button>
    </form>
  )
}

/** Back from payment, or enough credits: wait for them to land, then start the report. */
function Run({ handle, loading, onShort }: { handle: string; loading: boolean; onShort: () => void }) {
  const router = useRouter()
  const qc = useQueryClient()
  const [err, setErr] = React.useState<string | null>(null)
  const [n, setN] = React.useState(0)
  const started = React.useRef(-1)
  React.useEffect(() => {
    if (loading || started.current === n) return
    started.current = n
    void (async () => {
      if (!valid(handle)) return onShort()
      try {
        // A card payment can take a few seconds to reach the balance.
        for (let i = 0; ; i++) {
          // One failed read must not strand someone who has just paid.
          const ov = await ssApi.overview().catch(() => null)
          if (ov && ov.credits.balance >= (ov.modules.find((m) => m.key === 'account')?.monthly_credits ?? REPORT)) break
          if (i >= 12) return setErr('Your payment is still on its way. Your credits will appear in Billing, and you can start the report then.')
          await new Promise((r) => setTimeout(r, 2500))
        }
        await ssApi.account.connect(handle)
        // They have just chosen and paid for this, so the module's own introduction is skipped.
        sessionStorage.setItem('ss-intro-seen:account', '1')
        await ssApi.intros.mark('account').catch(() => null)
        await qc.invalidateQueries({ queryKey: ['ss'] })
        router.replace('/intelligence')
      } catch (e) { setErr(say(e, 'The report did not start. Please try again.')) }
    })()
  }, [loading, handle, n, onShort, qc, router])
  return (
    <div className="grid justify-items-start gap-6 pt-8" aria-live="polite">
      {err ? <>
        <h1 className="disp m-0 text-[38px] font-bold tracking-[-.035em]">Nearly there</h1>
        <p role="alert" className="m-0 max-w-[46ch] text-[17px] leading-relaxed text-[var(--mute)]">{err}</p>
        <div className="flex flex-wrap gap-3"><button type="button" onClick={() => { setErr(null); setN(n + 1) }} className={BTN}>Try again</button>
          <Link href="/billing" className="inline-flex h-12 items-center px-4 text-[15px] font-semibold">Open Billing</Link></div>
      </> : <>
        <Loader2 className="size-9 animate-spin" strokeWidth={1.75} />
        <h1 className="disp m-0 text-[38px] font-bold leading-[1.04] tracking-[-.035em] sm:text-[48px]">Starting your report on @{handle}</h1>
      </>}
    </div>
  )
}
