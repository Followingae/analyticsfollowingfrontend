'use client'

import { useCallback, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Camera, Check, CircleDashed, Clapperboard, Loader2, Smartphone, type LucideIcon } from 'lucide-react'
import { API_CONFIG } from '@/config/api'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { PhoneField, phoneFieldProblem } from '@/components/phone/PhoneField'
import { cn } from '@/lib/utils'

const API = `${API_CONFIG.BASE_URL}/api/v1/public/creator-rates`
const PREVIEW = process.env.NODE_ENV !== 'production'

type Key = 'reel' | 'story' | 'ugc' | 'shoot'
type Rates = Partial<Record<Key, number>>
type View = 'loading' | 'form' | 'done' | 'missing' | 'offline'

const JOBS: { key: Key; label: string; per: string; icon: LucideIcon; tint: string }[] = [
  { key: 'reel', label: 'Reel', per: 'each', icon: Clapperboard, tint: 'bg-[#e4edf5]' },
  { key: 'story', label: 'Story', per: 'each', icon: CircleDashed, tint: 'bg-[#f7f0dc]' },
  { key: 'ugc', label: 'UGC video', per: 'each', icon: Smartphone, tint: 'bg-[#f7f0dc]' },
  { key: 'shoot', label: 'Photoshoot', per: 'per hour', icon: Camera, tint: 'bg-[#e4edf5]' },
]

const APPS = [
  { name: 'Following', line: 'Apply for jobs', img: '/creator-rates/following.jpg', tint: 'bg-[#f7f0dc]',
    ios: 'https://apps.apple.com/app/id6784258123', android: 'https://play.google.com/store/apps/details?id=ae.following.creators' },
  { name: 'Inflink', line: 'Your link in bio', img: '/creator-rates/inflink.jpg', tint: 'bg-[#e4edf5]',
    ios: 'https://apps.apple.com/app/id6782022295', android: 'https://play.google.com/store/apps/details?id=ae.inflink.app' },
]

export default function RatesPage({ token }: { token: string }) {
  const still = useReducedMotion()
  const demo = PREVIEW && token === 'preview'
  const [view, setView] = useState<View>('loading')
  const [name, setName] = useState<string | null>(null)
  const [rates, setRates] = useState<Rates>({})
  const [phone, setPhone] = useState('')
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<{ at: 'rates' | 'phone' | 'send'; text: string } | null>(null)

  const load = useCallback(async () => {
    setView('loading')
    if (demo) {
      setName('Ezara')
      setView((new URLSearchParams(window.location.search).get('state') as View) || 'form')
      return
    }
    try {
      const r = await fetch(`${API}/${encodeURIComponent(token)}`, { cache: 'no-store' })
      if (r.status === 404) return setView('missing')
      if (!r.ok) return setView('offline')
      const d = await r.json()
      setName(d.name || null)
      setRates(d.rates || {})
      setView(d.sent ? 'done' : 'form')
    } catch {
      setView('offline')
    }
  }, [demo, token])
  useEffect(() => { void load() }, [load])

  async function send() {
    if (!Object.values(rates).some(Boolean)) return setProblem({ at: 'rates', text: 'Add at least one rate' })
    const bad = phoneFieldProblem(phone, true)
    if (bad) return setProblem({ at: 'phone', text: bad })
    setProblem(null)
    setBusy(true)
    try {
      if (demo) await new Promise((r) => setTimeout(r, 900))
      else {
        const r = await fetch(`${API}/${encodeURIComponent(token)}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rates, whatsapp: phone, whatsapp_ok: ok }),
        })
        if (!r.ok) throw new Error(String(r.status))
      }
      setView('done')
      window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
    } catch {
      setProblem({ at: 'send', text: 'That did not send. Your rates are still here, so please try again.' })
    } finally {
      setBusy(false)
    }
  }

  const title = view === 'done' ? "You're on our list." : view === 'missing' ? 'This link is not working.'
    : view === 'offline' ? 'We could not open this.' : name ? `Hi ${name}, what do you charge?` : 'What do you charge?'

  return (
    <main className="min-h-[100dvh] bg-white text-[#12171c] antialiased lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="p-3 lg:sticky lg:top-0 lg:h-[100dvh] lg:p-5">
        <div className="relative h-[232px] overflow-hidden rounded-[28px] bg-[#3c6489] sm:h-[320px] lg:h-full">
          <picture>
            <source media="(min-width: 1024px)" srcSet="/creator-rates/hero-tall.jpg" />
            <img src="/creator-rates/hero-wide.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-left-top lg:object-top" />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-r from-[#183450]/40 to-transparent lg:bg-gradient-to-t lg:from-[#183450]/50 lg:to-transparent" />
          <img src="/creator-rates/following-white.svg" alt="Following" className="absolute left-5 top-5 h-6 lg:bottom-[178px] lg:left-8 lg:top-auto lg:h-8" />
          <p className="absolute left-5 top-[66px] text-[26px] font-extrabold leading-none tracking-[-.045em] text-white lg:bottom-8 lg:left-8 lg:top-auto lg:text-[64px]">
            Brands,<br />meet you.
          </p>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-[520px] flex-col justify-center px-5 pb-10 pt-5 lg:min-h-[100dvh] lg:py-14">
          <div key={view} className="motion-safe:animate-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-300">
            {view === 'loading' ? (
              <div aria-busy="true" aria-label="Opening" className="space-y-4">
                <Skeleton className="h-9 w-4/5 rounded-full" />
                <div className="grid grid-cols-2 gap-3">{JOBS.map((j) => <Skeleton key={j.key} className="h-[132px] rounded-[24px]" />)}</div>
                <Skeleton className="h-14 rounded-[18px]" />
              </div>
            ) : (
              <>
                {view === 'done' && (
                  <motion.span initial={still ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 17, delay: 0.1 }}
                    className="mb-5 flex size-14 items-center justify-center rounded-full bg-[#d3ff02]"><Check className="size-7" strokeWidth={2.6} /></motion.span>
                )}
                <h1 className="text-balance text-[28px] font-extrabold leading-[1.12] tracking-[-.035em] lg:text-[38px]">{title}</h1>
                <p className="mt-2 text-[15px] leading-relaxed text-[#5c636b]">
                  {view === 'form' && 'Fill in what you do. Leave the rest empty.'}
                  {view === 'done' && "We'll message you when a job fits. Meanwhile, get the apps."}
                  {view === 'missing' && 'Reply to our email and we will sort it out.'}
                  {view === 'offline' && 'Check your connection, then try again.'}
                </p>
              </>
            )}

            {view === 'offline' && <Button onClick={() => void load()} className="mt-6 h-14 rounded-[20px] bg-[#12171c] px-8 text-base font-bold text-white hover:bg-[#262d34]">Try again</Button>}

            {view === 'form' && (
              <form className="mt-6" noValidate onSubmit={(e) => { e.preventDefault(); void send() }}>
                <div className="grid grid-cols-2 gap-3">
                  {JOBS.map((j) => (
                    <label key={j.key} className={cn('group cursor-text rounded-[24px] p-4 outline-2 outline-offset-2 outline-transparent transition-[outline-color] focus-within:outline-[#12171c]', j.tint)}>
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white max-[374px]:hidden"><j.icon className="size-[18px]" strokeWidth={2} /></span>
                        <span className="min-w-0 leading-tight"><b className="block truncate text-[15px] font-bold">{j.label}</b><span className="text-[12px] text-[#5c636b]">{j.per}</span></span>
                      </span>
                      <span className="mt-5 flex items-baseline gap-1.5">
                        <span className="text-[14px] font-bold text-[#5c636b]">AED</span>
                        <input inputMode="numeric" autoComplete="off" placeholder="0" aria-label={`${j.label}, ${j.per}, in AED`}
                          value={rates[j.key] ? rates[j.key]!.toLocaleString('en-US') : ''}
                          onChange={(e) => {
                            const n = Number(e.target.value.replace(/\D/g, '').slice(0, 6))
                            setRates((r) => ({ ...r, [j.key]: n || undefined }))
                            if (problem?.at === 'rates') setProblem(null)
                          }}
                          className="w-full min-w-0 bg-transparent text-[28px] font-extrabold leading-none tracking-[-.03em] tabular-nums outline-none placeholder:text-[#12171c]/25" />
                      </span>
                    </label>
                  ))}
                </div>
                {problem?.at === 'rates' && <p role="alert" className="mt-2 text-[13px] font-semibold text-[#b42318]">{problem.text}</p>}

                <p className="mb-2 mt-6 text-[15px] font-bold">Your WhatsApp</p>
                <div className="[&_button]:!h-14 [&_button]:rounded-[18px] [&_button]:border-[#dfe3e6] [&_button]:shadow-none [&_input]:h-14 [&_input]:rounded-[18px] [&_input]:border-[#dfe3e6] [&_input]:text-[16px] [&_input]:font-semibold [&_input]:shadow-none">
                  <PhoneField value={phone} required aria-label="Your WhatsApp number" onChange={(v) => { setPhone(v); if (problem?.at === 'phone') setProblem(null) }} />
                </div>
                {problem?.at === 'phone' && <p role="alert" className="mt-2 text-[13px] font-semibold text-[#b42318]">{problem.text}</p>}
                <label className="mt-1 flex min-h-12 cursor-pointer items-center gap-3 text-[14px] text-[#414950]">
                  <Checkbox checked={ok} onCheckedChange={(v: boolean | "indeterminate") => setOk(v === true)} className="size-6 rounded-[8px] border-[#9aa3ab] shadow-none data-[state=checked]:border-[#12171c] data-[state=checked]:bg-[#12171c] data-[state=checked]:text-white" />
                  Message me about jobs on WhatsApp
                </label>

                {problem?.at === 'send' && <p role="alert" className="mt-2 rounded-[18px] bg-[#fdecea] p-4 text-[14px] text-[#8c1d13]">{problem.text}</p>}
                <Button type="submit" disabled={busy} className="mt-4 h-[60px] w-full rounded-[22px] bg-[#12171c] text-[17px] font-bold text-white hover:bg-[#262d34]">
                  {busy ? <><Loader2 className="size-5 animate-spin" /> Sending</> : <>Send my rates <ArrowRight className="size-5" /></>}
                </Button>
              </form>
            )}

            {view === 'done' && (
              <>
                <div className="mt-7 grid grid-cols-2 gap-3">
                  {APPS.map((a) => (
                    <div key={a.name} className={cn('overflow-hidden rounded-[28px] pb-4 text-center', a.tint)}>
                      <img src={a.img} alt="" className="w-full" />
                      <p className="mt-1 text-[18px] font-bold">{a.name}</p>
                      <p className="text-[13px] text-[#5c636b]">{a.line}</p>
                      <div className="mt-4 space-y-2 px-4">
                        <a href={a.ios} target="_blank" rel="noreferrer" className="mx-auto block max-w-[132px] transition-transform active:scale-95"><img src="/creator-rates/appstore.png" alt={`${a.name} on the App Store`} /></a>
                        <a href={a.android} target="_blank" rel="noreferrer" className="mx-auto block max-w-[132px] transition-transform active:scale-95"><img src="/creator-rates/googleplay.png" alt={`${a.name} on Google Play`} /></a>
                      </div>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => setView('form')} className="mx-auto mt-4 block min-h-11 px-4 text-[14px] font-semibold text-[#5c636b] underline-offset-4 hover:underline">Change my rates</button>
              </>
            )}
          </div>
      </section>
    </main>
  )
}
