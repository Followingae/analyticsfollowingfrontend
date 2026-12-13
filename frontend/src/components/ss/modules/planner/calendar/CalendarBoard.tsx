'use client'

/**
 * The creator content calendar, ready: mix, pillars, moments with booking deadlines, the month
 * grid, and one shoot open on the right (shoot pack, creators, budget, KPI, actions, tweaks).
 */
import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlarmClock, CalendarDays, Camera, ChevronLeft, ChevronRight, Clapperboard, Clock, Film, Flag, Gift, Info, Layers,
  Megaphone, Moon, RefreshCw, Send, Sparkles, Target, Users, Wallet, X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { calendarApi, TIER_LABEL, TIER_RANGE, BUDGET_LABEL, type Calendar, type Moment, type Shoot } from '@/services/ssCalendar'
import { compactNum, dirhams, SsCreditsError } from '@/services/ssApi'
import { followJob } from '@/services/ssDepth'
import { ActionButton, AuroraBorder, Segmented, ssToast } from '../../../mf'
import { Avatar, CreditsShort, Write } from '../../../ui'
import { useNarrow } from '../../../depth/charts'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const parse = (s: string) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d) }
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const short = (s: string) => { const d = parse(s); return `${d.getDate()} ${MON[d.getMonth()]}` }
const range = (lo: number, hi: number) => lo === hi ? dirhams(hi, { compact: true }) : `${dirhams(lo, { compact: true })} to ${dirhams(hi, { compact: true })}`
const W_TONE: Record<Moment['weight'], string> = { ramadan: '#8b7cf6', major: '#d7f25c', standard: '#7cc4f6', light: '#d9dcd2' }

export function CalendarBoard({ data, initialOpen }: { data: Calendar; initialOpen?: string }) {
  const narrow = useNarrow()
  const items = data.items || []
  const moms = data.moments || []
  const [open, setOpen] = React.useState<string | null>(initialOpen ?? null)
  React.useEffect(() => { if (!narrow && !initialOpen) setOpen((o) => o ?? items[0]?.id ?? null) }, [narrow]) // eslint-disable-line react-hooks/exhaustive-deps
  const months = React.useMemo(() => {
    const out: string[] = []; const s = parse(data.start!); const e = parse(data.end!)
    for (let d = new Date(s.getFullYear(), s.getMonth(), 1); d <= e; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) out.push(ymd(d).slice(0, 7))
    return out
  }, [data.start, data.end])
  const [mi, setMi] = React.useState(0)
  const month = months[Math.min(mi, months.length - 1)]
  const shoot = items.find((s) => s.id === open) || null
  const momById = Object.fromEntries(moms.map((m) => [m.id, m]))

  return (
    <div className="grid gap-5">
      {!data.signals?.has_report && (
        <div className="flex items-start gap-3 rounded-[20px] bg-[var(--lime2)] p-4 text-[14px]" role="status">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>Built on region and category defaults. Run Account Intelligence and the posting hours move to your own best slots.</span>
        </div>
      )}
      <Overview data={data} />
      <Moments moms={moms} />
      <div className={cn('grid gap-5', !narrow && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]')}>
        <section className="card grid content-start gap-3 p-4 sm:p-5" aria-label="Month">
          <div className="flex items-center justify-between gap-2">
            <button type="button" className="btn !p-2" aria-label="Previous month" disabled={mi === 0} onClick={() => setMi(mi - 1)}><ChevronLeft className="size-4" /></button>
            <h3 className="disp text-[20px] font-extrabold">{MON[Number(month.slice(5)) - 1]} {month.slice(0, 4)}</h3>
            <button type="button" className="btn !p-2" aria-label="Next month" disabled={mi >= months.length - 1} onClick={() => setMi(mi + 1)}><ChevronRight className="size-4" /></button>
          </div>
          {narrow
            ? <MonthList month={month} items={items} moms={moms} open={open} onOpen={setOpen} />
            : <MonthGrid month={month} items={items} moms={moms} open={open} onOpen={setOpen} />}
        </section>
        {shoot && !narrow && <ShootPanel key={shoot.id} data={data} s={shoot} moment={shoot.moment_id ? momById[shoot.moment_id] : undefined} onClose={() => setOpen(null)} />}
      </div>
      {shoot && narrow && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[var(--stage)] p-3" role="dialog" aria-label={shoot.pack.title}>
          <ShootPanel key={shoot.id} data={data} s={shoot} moment={shoot.moment_id ? momById[shoot.moment_id] : undefined} onClose={() => setOpen(null)} />
        </div>
      )}
    </div>
  )
}

/* ── overview: mix, pillars, totals ──────────────────────────────────── */
function Overview({ data }: { data: Calendar }) {
  const qc = useQueryClient()
  const [mix, setMix] = React.useState(data.mix!)
  const save = async (k: 'brand' | 'ugc' | 'boost', v: number) => {
    const next = { ...mix, [k]: v }; setMix(next)
    try { await calendarApi.mix(data.plan_id!, { [k]: v }); qc.invalidateQueries({ queryKey: ['ss', 'calendar'] }) } catch { ssToast('The mix did not save. Try again.') }
  }
  const total = mix.brand + mix.ugc + mix.boost || 1
  const lanes = [
    { k: 'brand' as const, label: 'Brand posts', icon: Megaphone, tone: 'var(--line2)', n: mix.brand },
    { k: 'ugc' as const, label: 'Creator shoots', icon: Camera, tone: 'var(--lime)', n: mix.ugc },
    { k: 'boost' as const, label: 'Paid boosts', icon: Target, tone: '#8b7cf6', n: mix.boost },
  ]
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="card p-5 sm:p-6">
        <div className="grid gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="disp text-[22px] font-extrabold">Every month</h2>
            <span className="text-[13px] text-[var(--mute)]">{data.countries?.join(', ')} · {BUDGET_LABEL[data.budget_band || 'under_10k']}</span>
          </div>
          <div className="flex h-3 overflow-hidden rounded-full" aria-hidden="true">
            {lanes.map((l) => <span key={l.k} style={{ width: `${(l.n / total) * 100}%`, background: l.tone }} className="transition-all duration-500" />)}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {lanes.map((l) => (
              <div key={l.k} className="grid gap-2 rounded-[18px] bg-[var(--stage)] p-3">
                <span className="flex items-center gap-2 text-[13px] font-semibold"><l.icon className="size-4" aria-hidden="true" />{l.label}</span>
                <Write><Stepper value={l.n} max={l.k === 'boost' ? mix.ugc : 30} onChange={(v) => save(l.k, v)} label={l.label} /></Write>
              </div>
            ))}
          </div>
          <span className="text-[12px] text-[var(--mute)]">More or fewer creator shoots apply when you regenerate. Boosts go to the shoots on the biggest moments.</span>
        </div>
      </div>
      <div className="card grid content-start gap-4 p-5 sm:p-6">
        <div className="grid grid-cols-3 gap-3">
          <Stat icon={Camera} n={String(data.items?.length || 0)} label="shoots" />
          <Stat icon={Flag} n={String(data.moments?.length || 0)} label="moments" />
          <Stat icon={Wallet} n={data.budget_total ? range(data.budget_total.low_cents, data.budget_total.high_cents) : 'On request'} label="creator budget" />
        </div>
        <div className="grid gap-2">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-[var(--mute)]">Pillars</span>
          <div className="flex flex-wrap gap-2">
            {(data.pillars || []).map((p) => <span key={p.id} className="chip" title={p.products.join(', ')}><Layers className="size-3.5" aria-hidden="true" />{p.name}{p.products.length > 0 && <span className="text-[var(--mute)]">{p.products.length}</span>}</span>)}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Stepper({ value, max, onChange, label }: { value: number; max: number; onChange: (v: number) => void; label: string }) {
  return (
    <span className="flex items-center justify-between gap-2">
      <button type="button" className="btn !px-3 !py-1.5" aria-label={`Fewer ${label}`} disabled={value <= 0} onClick={() => onChange(value - 1)}>-</button>
      <span className="disp text-[26px] font-extrabold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className="btn !px-3 !py-1.5" aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </span>
  )
}

function Stat({ icon: I, n, label }: { icon: typeof Camera; n: string; label: string }) {
  return (
    <div className="grid min-w-0 gap-1">
      <I className="size-4 text-[var(--mute)]" aria-hidden="true" />
      <span className={cn("disp font-extrabold leading-tight", n.length > 8 ? "text-[16px] sm:text-[18px]" : "text-[20px] sm:text-[24px]")}>{n.split('⃃').map((part, i) => i === 0 ? part : <React.Fragment key={i}><span className="mr-px text-[.7em] font-semibold">⃃</span>{part}</React.Fragment>)}</span>
      <span className="text-[12px] text-[var(--mute)]">{label}</span>
    </div>
  )
}

/* ── moments with booking deadlines ──────────────────────────────────── */
function Moments({ moms }: { moms: Moment[] }) {
  return (
    <section aria-label="Moments" className="grid gap-3">
      <div className="flex items-center gap-2"><Flag className="size-4" aria-hidden="true" /><h3 className="text-[15px] font-semibold">Moments and booking deadlines</h3></div>
      <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
        {moms.map((m) => (
          <div key={m.id} className="card grid w-[220px] shrink-0 snap-start content-start gap-2 p-4">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: W_TONE[m.weight] }} aria-hidden="true" />
              <span className="truncate text-[14px] font-semibold">{m.name}</span>
              {m.source === 'ai' && <Sparkles className="size-3.5 shrink-0 text-[var(--mute)]" aria-label="Suggested for your brand" />}
            </div>
            <span className="disp text-[22px] font-extrabold">{short(m.date)}{m.end ? <span className="text-[14px] font-semibold text-[var(--mute)]"> to {short(m.end)}</span> : null}</span>
            {m.approx && <span className="text-[12px] text-[var(--mute)]">Expected date</span>}
            <div className="grid gap-1 border-t border-[var(--line)] pt-2 text-[13px]">
              <span className={cn('flex items-center gap-1.5', m.late && 'text-[#c0392b]')}><Users className="size-3.5" aria-hidden="true" />Book by {short(m.book_by)}{m.late ? ', late' : ''}</span>
              <span className="flex items-center gap-1.5"><Send className="size-3.5" aria-hidden="true" />Brief by {short(m.brief_by)}</span>
            </div>
            {m.why && <span className="text-[12px] text-[var(--ink2)]">{m.why}</span>}
          </div>
        ))}
      </div>
    </section>
  )
}

/* ── month grid (desktop) and list (phone) ───────────────────────────── */
function MonthGrid({ month, items, moms, open, onOpen }: { month: string; items: Shoot[]; moms: Moment[]; open: string | null; onOpen: (id: string) => void }) {
  const first = parse(month + '-01')
  const lead = (first.getDay() + 6) % 7
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d} className="px-1 text-[11px] font-semibold text-[var(--mute)]">{d}</span>)}
      {cells.map((d, k) => {
        if (!d) return <span key={k} />
        const iso = `${month}-${String(d).padStart(2, '0')}`
        const onDay = items.filter((s) => s.date === iso)
        const mom = moms.find((m) => m.date === iso || (m.end && m.date <= iso && iso <= m.end))
        const dead = moms.filter((m) => m.book_by === iso || m.brief_by === iso)
        return (
          <div key={k} className="relative grid min-h-[96px] content-start gap-1 rounded-[12px] bg-[var(--stage)] p-1.5" style={mom ? { boxShadow: `inset 0 -3px 0 ${W_TONE[mom.weight]}` } : undefined}>
            <span className="text-[11px] font-semibold text-[var(--mute)]">{d}</span>
            {mom && mom.date === iso && <span className="truncate text-[10px] font-semibold">{mom.name}</span>}
            {dead.map((m) => <span key={m.id} className="flex items-center gap-1 truncate text-[10px] text-[var(--ink2)]"><AlarmClock className="size-3 shrink-0" aria-hidden="true" />{m.book_by === iso ? 'Book' : 'Brief'} {m.name}</span>)}
            {onDay.map((s) => (
              <button key={s.id} type="button" onClick={() => onOpen(s.id)} aria-pressed={open === s.id}
                className={cn('grid gap-0.5 rounded-[8px] bg-[var(--bg)] p-1.5 text-left transition hover:-translate-y-0.5', open === s.id && 'ring-2 ring-[var(--ink)]')}>
                <span className="flex items-center gap-1 text-[10px] font-semibold"><Clapperboard className="size-3" aria-hidden="true" />{s.count} {TIER_LABEL[s.tier]}{s.boost && <Target className="size-3 text-[#8b7cf6]" aria-label="Boosted" />}</span>
                <span className="line-clamp-2 text-[11px] font-semibold leading-tight">{s.pack.title}</span>
              </button>
            ))}
          </div>
        )
      })}
    </div>
  )
}

function MonthList({ month, items, moms, open, onOpen }: { month: string; items: Shoot[]; moms: Moment[]; open: string | null; onOpen: (id: string) => void }) {
  const list = items.filter((s) => s.date.startsWith(month))
  const dl = moms.flatMap((m) => [{ d: m.book_by, t: `Book creators for ${m.name}`, i: Users }, { d: m.brief_by, t: `Brief ${m.name}`, i: Send }]).filter((x) => x.d.startsWith(month))
  const rows = [...list.map((s) => ({ d: s.date, s })), ...dl.map((x) => ({ d: x.d, x }))].sort((a, b) => a.d.localeCompare(b.d))
  if (!rows.length) return <span className="py-8 text-center text-[14px] text-[var(--mute)]">No shoots this month</span>
  return (
    <div className="grid gap-2">
      {rows.map((r, k) => 'x' in r && r.x ? (
        <div key={k} className="flex items-center gap-2 rounded-[14px] px-3 py-2 text-[13px] text-[var(--ink2)]"><r.x.i className="size-4" aria-hidden="true" /><span className="w-12 font-semibold">{short(r.d)}</span>{r.x.t}</div>
      ) : 's' in r && r.s ? (
        <button key={k} type="button" onClick={() => onOpen(r.s!.id)} aria-pressed={open === r.s.id} className="flex items-center gap-3 rounded-[16px] bg-[var(--stage)] p-3 text-left">
          <span className="grid w-12 shrink-0 text-center"><span className="disp text-[20px] font-extrabold leading-none">{parse(r.d).getDate()}</span><span className="text-[11px] text-[var(--mute)]">{MON[parse(r.d).getMonth()]}</span></span>
          <span className="grid min-w-0 gap-0.5">
            <span className="truncate text-[14px] font-semibold">{r.s.pack.title}</span>
            <span className="text-[12px] text-[var(--mute)]">{r.s.count} {TIER_LABEL[r.s.tier]} · {r.s.deliverables.label}{r.s.boost ? ' · boosted' : ''}</span>
          </span>
        </button>
      ) : null)}
    </div>
  )
}

/* ── one shoot ───────────────────────────────────────────────────────── */
function ShootPanel({ data, s, moment, onClose }: { data: Calendar; s: Shoot; moment?: Moment; onClose: () => void }) {
  const qc = useQueryClient()
  const router = useRouter()
  const [short_, setShort] = React.useState<SsCreditsError | null>(null)
  const [tab, setTab] = React.useState('Shoot')
  const [date, setDate] = React.useState(s.date)
  const pillar = (data.pillars || []).find((p) => p.id === s.pillar_id)
  const refresh = () => qc.invalidateQueries({ queryKey: ['ss', 'calendar'] })
  const run = async (fn: () => Promise<unknown>, okMsg: string) => {
    try { await fn(); await refresh(); ssToast(okMsg) } catch (e) { if (e instanceof SsCreditsError) setShort(e); else { ssToast('That did not work. Try again.'); throw e } }
  }
  return (
    <AuroraBorder radius={28} className="self-start">
      <article className="grid gap-4 rounded-[28px] bg-[var(--bg)] p-5 sm:p-6" aria-label={s.pack.title}>
        <div className="flex items-start gap-3">
          <div className="grid min-w-0 flex-1 gap-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-semibold">
              {moment && <span className="chip !py-1" style={{ background: W_TONE[moment.weight] }}>{moment.name}</span>}
              {pillar && <span className="chip !py-1">{pillar.name}</span>}
              {s.boost && <span className="chip !py-1"><Target className="size-3" aria-hidden="true" />Boosted</span>}
            </div>
            <h3 className="disp text-[24px] font-extrabold leading-tight">{s.pack.title}</h3>
          </div>
          <button type="button" className="btn !p-2" aria-label="Close" onClick={onClose}><X className="size-4" /></button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Fact icon={CalendarDays} k="Post" v={`${short(s.window.from)}${s.window.to !== s.window.from ? ` to ${short(s.window.to)}` : ''}`} />
          <Fact icon={Clock} k="Hours" v={s.window.hours.replace(' to ', ' to ')} />
          <Fact icon={Users} k="Creators" v={`${s.count} ${TIER_LABEL[s.tier]}`} sub={TIER_RANGE[s.tier]} />
          <Fact icon={s.deal === 'barter' ? Gift : Wallet} k="Deal" v={s.deal === 'barter' ? 'Barter' : 'Paid'} />
        </div>

        <Segmented options={['Shoot', 'Creators', 'Tweak']} value={tab} onChange={setTab} />

        {tab === 'Shoot' && (
          <div className="grid gap-4">
            <div className="rounded-[20px] bg-[var(--lime)] p-4 on-lime">
              <span className="text-[11px] font-semibold uppercase tracking-wide">First 3 seconds</span>
              <p className="mt-1 text-[17px] font-semibold leading-snug">{s.pack.hook || s.hook}</p>
            </div>
            {s.pack.concept && <p className="text-[14px] text-[var(--ink2)]">{s.pack.concept}</p>}
            <Steps title="Script beats" icon={Film} items={s.pack.beats} numbered />
            <Steps title="Shot list" icon={Camera} items={s.pack.shots} />
            <div className="grid gap-2">
              <span className="flex items-center gap-2 text-[13px] font-semibold"><Layers className="size-4" aria-hidden="true" />One shoot, many cuts</span>
              <div className="grid gap-2 sm:grid-cols-3">
                <Cut label={s.type === 'reel' ? '1 reel' : '1 carousel'} line={s.pack.caption} />
                <Cut label={`${s.deliverables.stories} stories`} line={s.pack.story_frames.join(' · ')} />
                <Cut label={s.boost ? 'Ad cut' : 'Teaser'} line={s.pack.ad_cut || s.deliverables.cuts[1]?.label} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Fact icon={Target} k={`Target ${s.kpi.label.toLowerCase()}`} v={s.kpi.target != null ? compactNum(s.kpi.target) : 'After booking'} sub={s.kpi.basis} />
              <Fact icon={Wallet} k="Creator budget" v={s.budget ? range(s.budget.low_cents, s.budget.high_cents) : 'On request'} sub={s.budget?.note || (s.budget ? `from ${s.budget.basis_n} matched creators` : 'Get pricing for a quote')} />
            </div>
          </div>
        )}

        {tab === 'Creators' && (
          <div className="grid gap-2">
            {s.creators.length === 0 && <span className="text-[14px] text-[var(--mute)]">No bookable creators of this size yet. Get pricing and our team finds them.</span>}
            {s.creators.map((c, i) => (
              <div key={c.username} className={cn('flex items-center gap-3 rounded-[18px] p-3', i < s.count ? 'bg-[var(--stage)]' : 'border border-dashed border-[var(--line2)]')}>
                <Avatar src={c.avatar} name={c.username} size={40} />
                <div className="grid min-w-0 flex-1">
                  <span className="truncate text-[14px] font-semibold">@{c.username}</span>
                  <span className="text-[12px] text-[var(--mute)]">{compactNum(c.followers)} · {c.avg_views ? `${compactNum(c.avg_views)} views` : TIER_LABEL[c.tier]}{c.location ? ` · ${c.location}` : ''}</span>
                </div>
                <span className="text-right text-[13px] font-semibold">{c.price ? <>{dirhams(c.price.cents, { compact: true })}<span className="block text-[11px] font-normal text-[var(--mute)]">{c.price.deliverable}</span></> : <span className="text-[var(--mute)]">On request</span>}</span>
                <Write>
                  <button type="button" className="btn !p-2" aria-label={`Swap @${c.username}`} onClick={() => run(() => calendarApi.swap(data.plan_id!, s.id, c.username), `Swapped @${c.username}`)}><RefreshCw className="size-4" /></button>
                </Write>
              </div>
            ))}
            {s.creators.length > s.count && <span className="text-[12px] text-[var(--mute)]">First {s.count} are the pick. The rest are backups.</span>}
          </div>
        )}

        {tab === 'Tweak' && (
          <Write>
            <div className="grid gap-4">
              <label className="grid gap-1.5 text-[13px] font-semibold">Move to
                <span className="flex gap-2">
                  <input type="date" value={date} min={data.start} max={data.end} onChange={(e) => setDate(e.target.value)} className="h-11 min-w-0 flex-1 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-3 text-[14px]" />
                  <ActionButton label="Move" busyLabel="Moving" doneLabel="Moved" onAction={() => run(() => calendarApi.move(s.id, date), `Moved to ${short(date)}`)} />
                </span>
              </label>
              <div className="grid gap-1.5">
                <span className="text-[13px] font-semibold">New idea for this shoot</span>
                <ActionButton label={data.regen_cost ? `Regenerate, ${data.regen_cost} credits` : 'Regenerate, free today'} busyLabel="Writing" doneLabel="New idea in"
                  icon="none" onAction={() => run(() => calendarApi.regenerate(data.plan_id!, s.id), 'New idea written')} />
              </div>
              {short_ && <CreditsShort error={short_} onDismiss={() => setShort(null)} />}
            </div>
          </Write>
        )}

        <Write>
          <div className="grid gap-2 border-t border-[var(--line)] pt-4 sm:grid-cols-2">
            <ActionButton label="Get pricing" busyLabel="Sending" doneLabel="Sent to our team" tone="lime"
              onAction={async () => { await calendarApi.pricing(s); ssToast('Pricing request sent. Quotes usually come back within a day.') }} />
            <ActionButton label="Brief it" busyLabel="Drafting" doneLabel="Opening"
              onAction={async () => {
                const { job_id } = await calendarApi.brief([s.id])
                if (job_id === 'job-brief') { ssToast('Brief drafted from this shoot'); return }
                const j = await followJob<unknown, { brief_id?: string }>(job_id, () => {})
                if (j.result?.brief_id) router.push(`/briefs/${j.result.brief_id}`)
              }} />
          </div>
        </Write>
        {moment && <span className="flex items-center gap-1.5 text-[12px] text-[var(--mute)]"><AlarmClock className="size-3.5" aria-hidden="true" />Book by {short(moment.book_by)} · brief by {short(moment.brief_by)}{moment.approx ? ' · expected date' : ''}</span>}
        {s.window.hours.startsWith('after iftar') && <span className="flex items-center gap-1.5 text-[12px] text-[var(--mute)]"><Moon className="size-3.5" aria-hidden="true" />Ramadan hours</span>}
      </article>
    </AuroraBorder>
  )
}

function Fact({ icon: I, k, v, sub }: { icon: typeof Clock; k: string; v: string; sub?: string }) {
  return (
    <div className="grid min-w-0 content-start gap-0.5 rounded-[16px] bg-[var(--stage)] p-3">
      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--mute)]"><I className="size-3.5" aria-hidden="true" />{k}</span>
      <span className="text-[15px] font-semibold leading-tight">{v}</span>
      {sub && <span className="text-[11px] leading-tight text-[var(--mute)]">{sub}</span>}
    </div>
  )
}

function Steps({ title, icon: I, items, numbered }: { title: string; icon: typeof Film; items: string[]; numbered?: boolean }) {
  if (!items.length) return null
  return (
    <div className="grid gap-2">
      <span className="flex items-center gap-2 text-[13px] font-semibold"><I className="size-4" aria-hidden="true" />{title}</span>
      <ol className="grid gap-1.5">
        {items.map((x, i) => (
          <li key={i} className="flex gap-2.5 text-[14px]">
            <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold', numbered ? 'bg-[var(--ink)] text-[var(--on-ink)]' : 'bg-[var(--stage)]')}>{numbered ? i + 1 : <Camera className="size-3" aria-hidden="true" />}</span>
            <span className="pt-0.5">{x}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Cut({ label, line }: { label: string; line?: string }) {
  return (
    <div className="grid content-start gap-1 rounded-[16px] border border-[var(--line)] p-3">
      <span className="text-[13px] font-semibold">{label}</span>
      {line && <span className="line-clamp-3 text-[12px] text-[var(--ink2)]">{line}</span>}
    </div>
  )
}

/** Loads the latest calendar for the workspace. */
export function useCalendar() {
  return useQuery({ queryKey: ['ss', 'calendar'], queryFn: () => calendarApi.get() })
}
