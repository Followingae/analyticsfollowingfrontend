'use client'

/**
 * The intro dialog's visual: a live mini preview of what each module gives the brand, built from
 * real components and the fixture imagery (GCC food posts and brand logos on our CDN), never stock
 * photography (founder, 12 Dec 2026: "this image is crap").
 *
 * Each preview plays a short sequence on a step clock and loops. With prefers-reduced-motion the
 * clock jumps to the final frame and stays there. The status capsule is MetalForge
 * (capsules/rendering, web), served as one script from public/ss/intro/mf and loaded on first use.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import { dirhams, type ModuleKey } from '@/services/ssApi'
import { FOOD, LOGO } from '@/services/ssFixtureMedia'

/* Four muted content-type tints; ink text on each passes AA. */
const TINT = { post: '#e6edf5', reel: '#f3e6dc', carousel: '#e4efe6', story: '#efe4ee' } as const
/* Real UAE food and lifestyle creators from our master database, avatars on our CDN (checked by eye, 12 Dec 2026). */
const CR = [
  ['noorulaiin', '7e2ba667-3036-4f90-b681-0a3d04322e1c'], ['ma.shaiban', 'ad01b3aa-6d63-4873-92b6-334f29e8f039'],
  ['mariam__salmann', '3352205e-2e58-481e-b209-1a6112abbcc8'], ['nabil.al.nahhas', '190bfdf5-5c38-493f-a32f-d3e4f1ee973e'],
  ['dima.ibraheem', 'ccec65a5-09c7-4a1a-b2cf-255b506e0679'], ['hmd_lens', '6004094b-8f7c-4aae-89cc-f5fa0bf6f880'],
  ['yehia_bakhour', '66e04ffe-0548-4ad8-825a-75f61f61e062'], ['hj.39', 'eb856d17-e6e5-40f2-be47-fd862ecce547'],
] as const
const face = (i: number) => `https://cdn.following.ae/profiles/${CR[i % CR.length][1]}/avatar-512.webp`
const handle = (i: number) => CR[i % CR.length][0]

function useReducedMotion() {
  const [r, setR] = React.useState(false)
  React.useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    setR(m.matches)
    const on = () => setR(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return r
}

/** 0..last, one step every `ms`, holds the last frame for `hold` steps, then loops. */
function useStep(last: number, ms = 650, hold = 6) {
  const reduced = useReducedMotion()
  const [s, setS] = React.useState(0)
  React.useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => setS((v) => (v >= last + hold ? 0 : v + 1)), ms)
    return () => window.clearInterval(id)
  }, [reduced, last, ms, hold])
  return reduced ? last : Math.min(s, last)
}

/** Fades and lifts a child in once `on` is true. */
function In({ on, className, children, from = 'y' }: { on: boolean; className?: string; children: React.ReactNode; from?: 'y' | 'x' | 's' }) {
  const off = from === 'x' ? 'translate-x-3' : from === 's' ? 'scale-95' : 'translate-y-2'
  return (
    <div className={cn('transition-all duration-500 ease-out motion-reduce:transition-none', on ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : cn('opacity-0', off), className)}>
      {children}
    </div>
  )
}

let capsuleLoad: Promise<void> | null = null
function loadCapsule() {
  if (typeof window === 'undefined') return Promise.resolve()
  if (!capsuleLoad) capsuleLoad = new Promise((res) => {
    if (customElements.get('rendering-capsule')) return res()
    const s = document.createElement('script')
    s.src = '/ss/intro/mf/rendering-capsule.js'; s.async = true; s.onload = () => res(); s.onerror = () => res()
    document.head.appendChild(s)
  })
  return capsuleLoad
}

/** MetalForge status capsule; a plain chip with reduced motion. The tag is in the DOM before its
 *  script loads, so the script upgrades it instead of mounting its own demo capsule on the page. */
function Capsule({ word }: { word: string }) {
  const reduced = useReducedMotion()
  React.useEffect(() => { if (!reduced) void loadCapsule() }, [reduced])
  if (reduced) return <span className="inline-flex h-8 items-center rounded-full bg-white px-3 text-[12px] font-semibold text-[#3a3f47]">{word}</span>
  return React.createElement('rendering-capsule', { word, size: '1', style: { display: 'block', width: CAP_W, height: CAP_H, margin: '-12px -12px -12px 0' }, 'aria-hidden': true })
}
const CAP_W = 224, CAP_H = 60

function Frame({ label, status, children }: { label: string; status: string; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col gap-3 p-5 sm:p-6" aria-hidden>
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#5b6068]">{label}</span>
        <Capsule word={status} />
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  )
}

const Card = ({ className, children }: { className?: string; children: React.ReactNode }) =>
  <div className={cn('rounded-[16px] border border-[#e8e8e4] bg-white shadow-[0_1px_2px_rgba(13,15,18,0.04)]', className)}>{children}</div>

/* eslint-disable @next/next/no-img-element */

function Planner() {
  const POSTS: { d: number; t: keyof typeof TINT; hook: string }[] = [
    { d: 2, t: 'reel', hook: 'National Day box, unboxed' }, { d: 5, t: 'carousel', hook: '3 toppings, 1 vote' },
    { d: 9, t: 'post', hook: 'Friday feast for six' }, { d: 12, t: 'reel', hook: 'Stuffed crust, slow pull' },
    { d: 16, t: 'story', hook: 'Poll: thin or pan' }, { d: 19, t: 'carousel', hook: 'Late night menu' },
    { d: 23, t: 'reel', hook: 'Family table, 7pm' }, { d: 26, t: 'post', hook: 'New Year order ahead' },
  ]
  const s = useStep(POSTS.length + 2)
  return (
    <Frame label="December plan" status="Planning">
      <Card className="p-3">
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-[#5b6068]">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
        </div>
        <div className="mt-1.5 grid grid-cols-7 gap-1">
          {Array.from({ length: 28 }, (_, i) => {
            const day = i + 1
            const p = POSTS.findIndex((x) => x.d === day)
            const nd = day === 2
            return (
              <div key={i} className={cn('relative h-[38px] rounded-[7px] bg-[#f6f6f3] p-1 text-[9px] font-semibold text-[#3a3f47]', nd && s >= 1 && 'bg-[#d7f25c] text-[#0d0f12]')}>
                {day}
                {p >= 0 && <In on={s > p} from="s" className="absolute inset-x-1 bottom-1 h-[14px] rounded-[4px]"><div className="size-full rounded-[4px]" style={{ background: TINT[POSTS[p].t] }} /></In>}
              </div>
            )
          })}
        </div>
      </Card>
      <In on={s >= 1} className="mt-3">
        <Card className="flex items-center gap-3 p-3">
          <img src={FOOD[3]} alt="" className="size-12 rounded-[10px] object-cover" />
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#5b6068]">2 Dec, UAE National Day · Reel</div>
            <div className="truncate text-[14px] font-bold text-[#0d0f12]">{POSTS[0].hook}</div>
          </div>
        </Card>
      </In>
      <In on={s >= POSTS.length + 1} from="x" className="mt-3">
        <Card className="flex items-center justify-between p-3">
          <span className="text-[12px] font-semibold text-[#3a3f47]">Creators for this idea</span>
          <div className="flex -space-x-2">{[0, 1, 2, 3].map((i) => <img key={i} src={face(i)} alt="" className="size-8 rounded-full border-2 border-white object-cover" />)}</div>
        </Card>
      </In>
    </Frame>
  )
}

function Account() {
  const BARS = [32, 41, 38, 52, 47, 64, 88]
  const s = useStep(BARS.length + 3)
  return (
    <Frame label="Your report" status="Reading">
      <Card className="p-4">
        <div className="text-[12px] font-semibold text-[#5b6068]">Finding 1 of 3</div>
        <div className="mt-1 text-[17px] font-extrabold leading-snug text-[#0d0f12]">Reels posted Thursday at 8pm reach 2.4x your average.</div>
        <div className="mt-4 flex h-[110px] items-end gap-2">
          {BARS.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div className={cn('w-full rounded-t-[6px] transition-[height] duration-700 ease-out motion-reduce:transition-none', i === BARS.length - 1 ? 'bg-[#d7f25c] ring-1 ring-inset ring-[#0d0f12]/10' : 'bg-[#e6edf5]')}
                style={{ height: s > i ? `${h}px` : "4px" }} />
              <span className="text-[10px] font-semibold text-[#5b6068]">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][(i + 4) % 7]}</span>
            </div>
          ))}
        </div>
      </Card>
      <In on={s >= BARS.length + 1} className="mt-3">
        <Card className="flex items-center gap-3 p-3">
          <img src={FOOD[8]} alt="" className="size-11 rounded-[10px] object-cover" />
          <div className="text-[13px] text-[#3a3f47]"><b className="text-[#0d0f12]">48,200</b> reach on your best Reel</div>
        </Card>
      </In>
      <In on={s >= BARS.length + 2} className="mt-3">
        <span className="inline-flex h-10 items-center rounded-full bg-[#0d0f12] px-5 text-[14px] font-semibold text-white">Get pricing</span>
      </In>
    </Frame>
  )
}

function Mentions() {
  const POSTS = [
    { h: handle(0), r: 18400, img: FOOD[0], f: 0 }, { h: handle(3), r: 9600, img: FOOD[5], f: 3 },
    { h: handle(5), r: 6100, img: FOOD[11], f: 5 }, { h: handle(2), r: 31200, img: FOOD[17], f: 2 },
  ]
  const s = useStep(POSTS.length + 1)
  const reach = POSTS.slice(0, Math.min(s, POSTS.length)).reduce((a, p) => a + p.r, 0)
  return (
    <Frame label="This week" status="Watching">
      <Card className="flex items-baseline justify-between p-4">
        <span className="text-[13px] font-semibold text-[#3a3f47]">Free reach from creators</span>
        <span className="text-[26px] font-extrabold tabular-nums text-[#0d0f12]">{reach.toLocaleString('en-US')}</span>
      </Card>
      <div className="relative mt-3 h-[290px]">
        {POSTS.map((p, i) => (
          <In key={p.h} on={s > i} className="absolute inset-x-0" from="y">
            <div style={{ transform: `translateY(${i * 70}px)` }}>
              <Card className="flex items-center gap-3 p-2.5">
                <img src={p.img} alt="" className="size-12 rounded-[10px] object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5"><img src={face(p.f)} alt="" className="size-4 rounded-full" /><span className="truncate text-[13px] font-bold text-[#0d0f12]">@{p.h}</span></div>
                  <div className="text-[12px] text-[#5b6068]">Tagged @pizzahutuae · {p.r.toLocaleString('en-US')} reach</div>
                </div>
                <span className="rounded-full px-2 py-1 text-[11px] font-semibold text-[#0d0f12]" style={{ background: i % 2 ? TINT.post : TINT.reel }}>{i % 2 ? 'Post' : 'Reel'}</span>
              </Card>
            </div>
          </In>
        ))}
      </div>
    </Frame>
  )
}

function Competitors() {
  const SIDES = [
    { name: 'Pizza Hut UAE', logo: LOGO.pizzahutuae, n: 9, faces: [0, 1, 2], imgs: [FOOD[1], FOOD[4], FOOD[7]] },
    { name: "Domino's", logo: LOGO.dominosuae, n: 14, faces: [4, 5, 6], imgs: [FOOD[13], FOOD[16], FOOD[19]] },
  ]
  const s = useStep(5)
  return (
    <Frame label="Share of voice" status="Comparing">
      <div className="grid grid-cols-2 gap-3">
        {SIDES.map((b, k) => (
          <In key={b.name} on={s >= k} from="s">
            <Card className="p-3">
              <div className="flex items-center gap-2"><img src={b.logo} alt="" className="size-8 rounded-full border border-[#e8e8e4]" /><span className="truncate text-[13px] font-bold text-[#0d0f12]">{b.name}</span></div>
              <div className="mt-3 text-[26px] font-extrabold tabular-nums text-[#0d0f12]">{s >= 2 ? b.n : 0}</div>
              <div className="text-[11px] font-semibold text-[#5b6068]">creator posts this month</div>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {b.imgs.map((src, i) => <In key={src} on={s >= 3} from="s"><img src={src} alt="" className="aspect-[4/5] w-full rounded-[8px] object-cover" /></In>)}
              </div>
              <In on={s >= 4} className="mt-3"><div className="flex -space-x-2">{b.faces.map((i) => <img key={i} src={face(i)} alt="" className="size-7 rounded-full border-2 border-white" />)}</div></In>
            </Card>
          </In>
        ))}
      </div>
      <In on={s >= 5} className="mt-3">
        <Card className="p-3">
          <div className="flex h-3 overflow-hidden rounded-full"><div className="bg-[#d7f25c]" style={{ width: '39%' }} /><div className="flex-1 bg-[#e6edf5]" /></div>
          <div className="mt-2 flex justify-between text-[12px] font-semibold text-[#3a3f47]"><span>You 39%</span><span>Domino&apos;s 61%</span></div>
        </Card>
      </In>
    </Frame>
  )
}

function Match() {
  const C = [
    { h: handle(0), n: 'Dubai · Food', f: 0, score: 94, price: 380000 },
    { h: handle(1), n: 'Dubai · Food', f: 1, score: 91, price: 650000 },
    { h: handle(4), n: 'Dubai · Lifestyle', f: 4, score: 87, price: 160000 },
    { h: handle(6), n: 'Dubai · Food', f: 6, score: 82, price: 560000 },
  ]
  const s = useStep(C.length + 2)
  const ranked = s > C.length
  const order = ranked ? C.map((_, i) => i) : [2, 0, 3, 1]
  return (
    <Frame label="Goal: weekend orders, Dubai" status="Ranking">
      <div className="relative h-[330px]">
        {C.map((c, i) => (
          <div key={c.h} className="absolute inset-x-0 transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ transform: `translateY(${order.indexOf(i) * 78}px)` }}>
            <In on={s > Math.min(i, C.length - 1) || ranked} from="x">
              <Card className={cn('flex items-center gap-3 p-3', ranked && i === 0 && 'border-[#0d0f12]/20')}>
                <span className="w-4 text-[12px] font-bold text-[#5b6068]">{ranked ? i + 1 : ''}</span>
                <img src={face(c.f)} alt="" className="size-11 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-bold text-[#0d0f12]">@{c.h}</div>
                  <div className="text-[12px] text-[#5b6068]">{c.n} · from {dirhams(c.price)}</div>
                </div>
                <span className={cn('rounded-full px-2.5 py-1 text-[12px] font-bold tabular-nums text-[#0d0f12]', ranked && i === 0 ? 'bg-[#d7f25c]' : 'bg-[#f6f6f3]')}>{c.score}</span>
              </Card>
            </In>
          </div>
        ))}
      </div>
    </Frame>
  )
}

function Briefs() {
  const SECTIONS = [
    { h: 'Objective', b: 'Lift weekend delivery orders in Dubai by 15% over December.' },
    { h: 'Key message', b: 'The National Day box feeds the whole table for one price.' },
    { h: 'Deliverables', b: '1 Reel and 2 Stories per creator, posted Thursday evening.' },
    { h: 'Creators', b: `@${handle(0)}, @${handle(1)}, @${handle(4)}` },
  ]
  const s = useStep(SECTIONS.length + 1, 900)
  return (
    <Frame label="Campaign brief" status="Writing">
      <Card className="p-4">
        <div className="flex items-center gap-2.5 border-b border-[#e8e8e4] pb-3">
          <img src={LOGO.pizzahutuae} alt="" className="size-8 rounded-full border border-[#e8e8e4]" />
          <div><div className="text-[14px] font-extrabold text-[#0d0f12]">National Day weekend</div><div className="text-[11px] font-semibold text-[#5b6068]">Pizza Hut UAE · Draft</div></div>
        </div>
        <div className="mt-3 grid gap-3">
          {SECTIONS.map((x, i) => (
            <In key={x.h} on={s > i}>
              <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5b6068]">{x.h}</div>
              <div className="mt-0.5 text-[13px] leading-snug text-[#0d0f12]">
                {x.b}{s === i + 1 && <span className="ml-0.5 inline-block h-[13px] w-[2px] translate-y-[2px] animate-pulse bg-[#0d0f12] motion-reduce:hidden" />}
              </div>
            </In>
          ))}
        </div>
      </Card>
      <In on={s > SECTIONS.length} className="mt-3">
        <span className="inline-flex h-9 items-center rounded-full bg-[#d7f25c] px-4 text-[13px] font-semibold text-[#0d0f12]">Ready to approve</span>
      </In>
    </Frame>
  )
}

const VIEWS: Record<ModuleKey, () => React.ReactElement> = { planner: Planner, account: Account, mentions: Mentions, competitors: Competitors, match: Match, briefs: Briefs }

export function IntroPreview({ moduleKey }: { moduleKey: ModuleKey }) {
  const V = VIEWS[moduleKey]
  return V ? <V /> : null
}
