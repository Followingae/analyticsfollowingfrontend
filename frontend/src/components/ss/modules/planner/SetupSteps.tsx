'use client'

/**
 * The "we do the work, you confirm" steps of /planner/new:
 *   Regions   one tap per country
 *   Moments   we pull the holidays, shopping moments and seasons for those countries in the period,
 *             live on MetalForge waypoints; they tick or untick
 *   Selling   we read their Instagram (or their website) and show what they sell as cards to
 *             confirm, edit or remove; open questions only for gaps, always with suggestion chips
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, Globe, Pencil, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  plannerApi, addDays, parse, COUNTRY_CODES,
  type Detected, type Finding, type KeyDate, type Setup,
} from '@/services/ssPlanner'
import { ActionButton, AgentWaypoints, type WaypointsApi } from '../../mf'
import { useNarrow } from '../../depth/charts'

type SetS = React.Dispatch<React.SetStateAction<Setup>>
const field = 'w-full rounded-2xl border border-[var(--line2)] bg-[var(--bg)] px-4 py-3 text-[14px] placeholder:text-[var(--mute)]'

export function Head({ title, line }: { title: string; line: string }) {
  return (
    <div className="grid gap-2">
      <h1 className="disp max-w-[22ch] text-[28px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[36px]">{title}</h1>
      <p className="max-w-xl text-[15px] text-[var(--ink2)]">{line}</p>
    </div>
  )
}

/** A suggestion chip: tap to use it. */
export function Suggest({ items, onPick }: { items: string[]; onPick: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((x) => (
        <button key={x} type="button" onClick={() => onPick(x)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--line2)] bg-[var(--bg)] px-3.5 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--stage)]">
          <Plus className="size-3.5" strokeWidth={2.4} />{x}</button>
      ))}
    </div>
  )
}

/* ── 1. regions ─────────────────────────────────────────────────────────── */

export function StepRegions({ s, setS }: { s: Setup; setS: SetS }) {
  const on = (n: string) => s.brief.countries.includes(n)
  const toggle = (n: string) => setS((x) => ({ ...x, brief: { ...x.brief, countries: on(n) ? x.brief.countries.filter((y) => y !== n) : [...x.brief.countries, n] } }))
  return (
    <>
      <Head title="Where do your customers live?" line="Tap every country you sell in. We find the holidays, shopping festivals and seasons for each one." />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {COUNTRY_CODES.map(([code, name]) => (
          <button key={code} type="button" aria-pressed={on(name)} onClick={() => toggle(name)}
            className={cn('group relative grid h-[104px] content-between rounded-[22px] border p-4 text-left transition-all duration-200',
              on(name) ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line2)] bg-[var(--bg)] hover:border-[var(--ink)]')}>
            <span className={cn('text-[12px] font-bold tracking-[0.04em]', on(name) ? 'text-[var(--bg)]' : 'text-[var(--ink2)]')}>{code === 'SA' ? 'KSA' : code}</span>
            <b className="text-[18px] leading-tight">{name}</b>
            <span className={cn('absolute right-4 top-4 grid size-6 place-items-center rounded-full transition-all', on(name) ? 'bg-[var(--lime)] text-[#0d0f12]' : 'border border-[var(--line2)]')}>
              {on(name) && <Check className="size-3.5" strokeWidth={2.8} />}</span>
          </button>
        ))}
      </div>
    </>
  )
}

/* ── 2. moments: watched being found ────────────────────────────────────── */

const KIND_LABEL: Record<string, string> = { national: 'National days', religious: 'Religious holidays', retail: 'Shopping moments', seasonal: 'Seasons and gifting', season: 'Seasons and gifting', school: 'School calendar' }

export function StepMoments({ s, setS, end, found, setFound }: {
  s: Setup; setS: SetS; end?: string; found: KeyDate[] | null; setFound: (k: KeyDate[]) => void
}) {
  const narrow = useNarrow()
  const codes = COUNTRY_CODES.filter(([, n]) => s.brief.countries.includes(n)).map(([c]) => c)
  const to = end || addDays(s.start, 90)
  const q = useQuery({ queryKey: ['ss', 'planner', 'kd-c', s.start, to, codes.join(',')], queryFn: () => plannerApi.keyDates(s.start, to, codes), staleTime: 600_000 })
  const api = React.useRef<WaypointsApi | null>(null)
  const [ready, setReady] = React.useState(false)
  const [shown, setShown] = React.useState(found ? found.length : 0)
  const ran = React.useRef(!!found)

  /* Play the search once the dates are in: one waypoint per kind, the moments landing as found. */
  React.useEffect(() => {
    const a = api.current, items = q.data?.items
    if (!ready || !a || !items || ran.current) return
    ran.current = true
    const kinds = [...new Set(items.map((k) => KIND_LABEL[k.kind] || 'Other moments'))]
    a.begin(`Checking ${s.brief.countries.join(', ') || 'UAE'}`, kinds.length ? kinds : ['Calendar'])
    let i = 0, t = 0
    const timers: number[] = []
    kinds.forEach((kl) => {
      t += 520
      timers.push(window.setTimeout(() => a.step('Reading'), t))
      items.filter((k) => (KIND_LABEL[k.kind] || 'Other moments') === kl).forEach((k) => {
        t += 240
        timers.push(window.setTimeout(() => { a.log(`${k.name}, ${parse(k.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`); i++; setShown(i) }, t))
      })
    })
    timers.push(window.setTimeout(() => {
      a.done(); setFound(items)
      setS((x) => ({ ...x, key_dates: [...items.map((k) => ({ date: k.date, name: k.name })), ...x.key_dates.filter((k) => k.own)] }))
    }, t + 400))
    return () => timers.forEach(clearTimeout)
  }, [ready, q.data]) // eslint-disable-line react-hooks/exhaustive-deps

  const list = found || (q.data?.items || []).slice(0, shown)
  const on = (d: string, n: string) => s.key_dates.some((k) => k.date === d && k.name === n)
  const toggle = (k: KeyDate) => setS((x) => ({ ...x, key_dates: on(k.date, k.name) ? x.key_dates.filter((y) => !(y.date === k.date && y.name === k.name)) : [...x.key_dates, { date: k.date, name: k.name }] }))
  const [d, setD] = React.useState(''); const [n, setN] = React.useState('')
  const own = s.key_dates.filter((k) => k.own)
  return (
    <>
      <Head title="The moments in your plan" line="We pulled the holidays, shopping moments and seasons for your countries. Untick any you will not post for." />
      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="min-h-[260px] overflow-hidden rounded-[22px] bg-[var(--stage)] p-3">
          <AgentWaypoints onReady={(w: WaypointsApi) => { api.current = w; setReady(true) }} className="min-h-[260px]" width={narrow ? 280 : 280} />
        </div>
        <ul className="grid content-start gap-1.5" aria-live="polite">
          {list.map((k) => (
            <li key={k.date + k.name} className="animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
              <button type="button" aria-pressed={on(k.date, k.name)} onClick={() => toggle(k)}
                className={cn('grid w-full grid-cols-[28px_64px_minmax(0,1fr)_auto] items-center gap-3 rounded-[16px] px-3 py-2.5 text-left transition-colors',
                  on(k.date, k.name) ? 'bg-[var(--bg)] ring-1 ring-[var(--ink)]' : 'bg-transparent hover:bg-[var(--stage)]')}>
                <span className={cn('grid size-6 place-items-center rounded-md border', on(k.date, k.name) ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line2)]')}>
                  {on(k.date, k.name) && <Check className="size-3.5" strokeWidth={2.8} />}</span>
                <span className="text-[13px] font-bold tabular-nums">{parse(k.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                <span className="min-w-0"><b className="block truncate text-[14px]">{k.name}</b>
                  <span className="text-[12px] text-[var(--ink2)]">{KIND_LABEL[k.kind] || 'Moment'}{k.countries?.length ? `, ${k.countries.join(', ')}` : ''}</span></span>
                {k.approx && <span className="text-[12px] font-semibold text-[var(--ink2)]">moon date, may move a day</span>}
              </button>
            </li>
          ))}
          {q.isLoading && <li className="h-12 animate-pulse rounded-[16px] bg-[var(--stage)]" />}
          {found && !found.length && <li className="text-[14px] text-[var(--ink2)]">No public moments fall in this period for these countries. Add your own below.</li>}
        </ul>
      </div>
      <div className="grid gap-3 border-t border-[var(--line)] pt-5">
        <b className="text-[14px]">Your own dates</b>
        {own.map((k) => (
          <div key={k.date + k.name} className="flex items-center justify-between rounded-xl bg-[var(--stage)] px-3 py-2 text-[14px]">
            <span><b>{k.name}</b> <span className="text-[var(--ink2)]">{parse(k.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></span>
            <button type="button" aria-label={`Remove ${k.name}`} onClick={() => setS((x) => ({ ...x, key_dates: x.key_dates.filter((y) => y !== k) }))}><X className="size-4" /></button>
          </div>
        ))}
        <Suggest items={['Store opening', 'Menu launch', 'Anniversary', 'Brand birthday sale']} onPick={setN} />
        <div className="flex flex-wrap gap-2">
          <input type="date" value={d} onChange={(e) => setD(e.target.value)} className="h-11 rounded-full border border-[var(--line2)] bg-[var(--bg)] px-4 text-[14px]" aria-label="Date" />
          <input value={n} onChange={(e) => setN(e.target.value)} placeholder="Name it" className="h-11 min-w-0 flex-1 rounded-full border border-[var(--line2)] bg-[var(--bg)] px-4 text-[14px] placeholder:text-[var(--mute)]" aria-label="Name" />
          <button type="button" disabled={!d || !n.trim()} onClick={() => { setS((x) => ({ ...x, key_dates: [...x.key_dates, { date: d, name: n.trim(), own: true }] })); setD(''); setN('') }}
            className="h-11 rounded-full bg-[var(--ink)] px-5 text-[14px] font-semibold text-[var(--bg)] disabled:bg-[var(--line2)] disabled:text-[var(--ink2)]">Add</button>
        </div>
      </div>
    </>
  )
}

/* ── 3. what they sell: detected, then confirmed ────────────────────────── */

const KIND_HEAD: Record<Finding['kind'], string> = { product: 'Hero product', launch: 'New', offer: 'Offer', category: 'Range' }
const OFFER_CHIPS = ['Buy one get one', 'Free delivery weekend', 'Bundle for the family', 'Double loyalty points', 'App-only price']
const LAUNCH_CHIPS = ['New flavour or product', 'New branch opening', 'Seasonal menu', 'Limited edition']

export function StepSelling({ s, setS, det, setDet, picked, setPicked }: {
  s: Setup; setS: SetS; det: Detected | null; setDet: (d: Detected) => void; picked: string[]; setPicked: (p: string[]) => void
}) {
  const narrow = useNarrow()
  const [site, setSite] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [err, setErr] = React.useState<string | null>(null)
  const [edit, setEdit] = React.useState<string | null>(null)
  const api = React.useRef<WaypointsApi | null>(null)
  const [ready, setReady] = React.useState(false)

  const run = React.useCallback(async (website?: string) => {
    setBusy(true); setErr(null)
    const a = api.current
    a?.begin(website ? `Reading ${website}` : 'Reading your posts', website ? ['Homepage', 'Collections', 'What you sell'] : ['Last 40 posts', 'Products and themes', 'What you sell'])
    const tick = window.setInterval(() => a?.step('Reading'), 1400)
    try {
      const r = await plannerApi.detect(website)
      setDet(r)
      if (!r.needs_website) { setPicked(r.findings.map((f) => f.id)); r.findings.forEach((f) => a?.log(`${KIND_HEAD[f.kind]}: ${f.name}`)) }
      a?.done()
    } catch (e) { setErr(e instanceof Error ? e.message : 'We could not read that. Try again.') } finally { window.clearInterval(tick); setBusy(false) }
  }, [setDet, setPicked])
  React.useEffect(() => { if (ready && !det && !busy) void run() }, [ready]) // eslint-disable-line react-hooks/exhaustive-deps

  /* Confirmed findings become the brief the writer uses. */
  React.useEffect(() => {
    if (!det) return
    const f = det.findings.filter((x) => picked.includes(x.id))
    const join = (k: Finding['kind'][]) => f.filter((x) => k.includes(x.kind)).map((x) => x.name).join(', ')
    setS((x) => ({ ...x, brief: { ...x.brief, products: join(['product', 'category']), launches: join(['launch']) || x.brief.launches, offers: join(['offer']) || x.brief.offers } }))
  }, [det, picked]) // eslint-disable-line react-hooks/exhaustive-deps

  const rename = (id: string, name: string) => det && setDet({ ...det, findings: det.findings.map((f) => (f.id === id ? { ...f, name } : f)) })
  const gaps = det?.gaps || []
  return (
    <>
      <Head title={det?.findings.length ? 'We found these. Push any of them?' : 'What you sell'}
        line={det?.source === 'website' ? `Read from ${det.website}. Keep what you want in this plan.` : det?.source === 'instagram' ? `Read from @${det.handle}'s posts. Keep what you want in this plan.` : 'We read your posts or your website, so you only confirm.'} />
      {(!det || busy) && (
        <div className="min-h-[220px] overflow-hidden rounded-[22px] bg-[var(--stage)] p-3">
          <AgentWaypoints onReady={(w: WaypointsApi) => { api.current = w; setReady(true) }} className="min-h-[220px]" width={narrow ? 280 : 420} />
        </div>
      )}
      {det?.needs_website && !busy && (
        <div className="grid gap-3 rounded-[22px] border border-[var(--line2)] p-5">
          <b className="flex items-center gap-2 text-[15px]"><Globe className="size-4" />Your Instagram is not connected yet. What is your website?</b>
          <div className="flex flex-wrap gap-2">
            <input value={site} onChange={(e) => setSite(e.target.value)} placeholder="yourbrand.ae" inputMode="url" className="h-11 min-w-0 flex-1 rounded-full border border-[var(--line2)] bg-[var(--bg)] px-4 text-[14px] placeholder:text-[var(--mute)]" aria-label="Website" />
            <ActionButton label="Read my site" busyLabel="Reading" doneLabel="Read" resetAfter={0.5} onAction={() => run(site.trim())} />
          </div>
          {err && <p className="text-[13px] font-semibold text-[#8c1d18]">{err}</p>}
        </div>
      )}
      {det && !det.needs_website && det.findings.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-2">
          {det.findings.map((f) => {
            const on = picked.includes(f.id)
            return (
              <li key={f.id} className={cn('group relative grid content-start gap-1.5 rounded-[20px] border p-4 transition-all duration-200 animate-in fade-in motion-reduce:animate-none',
                on ? 'border-[var(--ink)] bg-[var(--bg)]' : 'border-dashed border-[var(--line2)] bg-[var(--stage)]')}>
                <span className="text-[12px] font-bold text-[var(--ink2)]">{KIND_HEAD[f.kind]}</span>
                {edit === f.id
                  ? <input autoFocus defaultValue={f.name} onBlur={(e) => { rename(f.id, e.target.value.trim() || f.name); setEdit(null) }} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} className={field} aria-label="Name" />
                  : <b className={cn('text-[18px] leading-tight', !on && 'text-[var(--ink2)] line-through decoration-1')}>{f.name}</b>}
                <span className="text-[13px] text-[var(--ink2)]">{f.detail}</span>
                {f.evidence && <span className="text-[12px] italic text-[var(--mute)]">{f.evidence}</span>}
                <span className="mt-1 flex gap-1.5">
                  <button type="button" onClick={() => setPicked(on ? picked.filter((x) => x !== f.id) : [...picked, f.id])}
                    className={cn('inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-semibold', on ? 'bg-[var(--ink)] text-[var(--bg)]' : 'border border-[var(--line2)] bg-[var(--bg)]')}>
                    {on ? <><Check className="size-3.5" />In the plan</> : <><Plus className="size-3.5" />Push it</>}</button>
                  <button type="button" onClick={() => setEdit(f.id)} aria-label={`Edit ${f.name}`} className="grid size-8 place-items-center rounded-full border border-[var(--line2)] bg-[var(--bg)] hover:border-[var(--ink)]"><Pencil className="size-3.5" /></button>
                </span>
              </li>
            )
          })}
        </ul>
      )}
      {det && !det.needs_website && (
        <div className="grid gap-5">
          {(gaps.includes('offers') || !det.findings.some((f) => f.kind === 'offer')) && (
            <div className="grid gap-2"><b className="text-[14px]">Any offer to push this period?</b>
              {s.brief.offers && <p className="text-[14px]">{s.brief.offers} <button type="button" className="ml-2 text-[13px] font-semibold underline underline-offset-4" onClick={() => setS((x) => ({ ...x, brief: { ...x.brief, offers: '' } }))}>Clear</button></p>}
              <Suggest items={OFFER_CHIPS} onPick={(o) => setS((x) => ({ ...x, brief: { ...x.brief, offers: [x.brief.offers, o].filter(Boolean).join(', ') } }))} /></div>
          )}
          {(gaps.includes('launches') || !det.findings.some((f) => f.kind === 'launch')) && (
            <div className="grid gap-2"><b className="text-[14px]">Anything launching?</b>
              {s.brief.launches && <p className="text-[14px]">{s.brief.launches} <button type="button" className="ml-2 text-[13px] font-semibold underline underline-offset-4" onClick={() => setS((x) => ({ ...x, brief: { ...x.brief, launches: '' } }))}>Clear</button></p>}
              <Suggest items={LAUNCH_CHIPS} onPick={(o) => setS((x) => ({ ...x, brief: { ...x.brief, launches: [x.brief.launches, o].filter(Boolean).join(', ') } }))} /></div>
          )}
        </div>
      )}
    </>
  )
}

/* ── audience: suggestions from what we read, never an empty box ────────── */

export function StepAudience({ s, setS, det }: { s: Setup; setS: SetS; det: Detected | null }) {
  const sugg = [...(det?.audience || []), 'Young families', 'Office workers at lunch', 'Students', 'Expats new to the city', 'Weekend groups of friends'].filter((x, i, a) => a.indexOf(x) === i).slice(0, 7)
  const chosen = s.brief.audience ? s.brief.audience.split(';').map((x) => x.trim()).filter(Boolean) : []
  const toggle = (a: string) => {
    const next = chosen.includes(a) ? chosen.filter((x) => x !== a) : [...chosen, a]
    setS((x) => ({ ...x, brief: { ...x.brief, audience: next.join('; ') } }))
  }
  return (
    <>
      <Head title="Who are these posts for?" line={det?.audience?.length ? 'The first ones come from your own posts. Tap all that fit.' : 'Tap all that fit. Captions and suggested creators follow them.'} />
      <div className="flex flex-wrap gap-2">
        {sugg.map((a) => (
          <button key={a} type="button" aria-pressed={chosen.includes(a)} onClick={() => toggle(a)}
            className={cn('inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors',
              chosen.includes(a) ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line2)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ink)]')}>
            {chosen.includes(a) ? <Check className="size-4" strokeWidth={2.6} /> : <Plus className="size-4" />}{a}</button>
        ))}
      </div>
    </>
  )
}
