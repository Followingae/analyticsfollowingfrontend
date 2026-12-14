/**
 * Content Planner as a creator content calendar (13 Dec 2026). Backend: /ss/planner-calendar/*.
 * Fixtures answer in the preview harness or with ?fixtures=1 (kept in this file, not ssFixtures).
 */
import { fixturesOn, ssRaw, SsCreditsError } from './ssApi'
import type { Detected } from './ssPlanner'

export type Tier = 'nano' | 'micro' | 'mid' | 'macro'
export type Budget = 'none' | 'under_10k' | '10k_50k' | 'over_50k'
export type CalGoal = 'awareness' | 'launches' | 'footfall' | 'sales' | 'community'
export interface Moment {
  id: string; date: string; end: string | null; name: string; weight: 'ramadan' | 'major' | 'standard' | 'light'
  approx: boolean; kind: string; countries: string[]; source: 'calendar' | 'ai'; why: string | null
  book_by: string; brief_by: string; days_to_book: number; late: boolean
}
export interface Pillar { id: string; name: string; kind: string; detail: string; products: string[] }
export interface Mix { brand: number; ugc: number; boost: number }
export interface Signals { has_report: boolean; posts_per_week: number; best_hour: number; best_days: string[]; basis: string }
export interface CalCreator {
  profile_id: string | null; username: string; full_name: string | null; avatar: string | null; followers: number; tier: Tier
  er_pct: number | null; avg_views: number | null; location: string | null; reasons: string[]
  price: { cents: number; deliverable: string; label: string | null } | null
}
export interface Shoot {
  id: string; date: string; time: string; type: 'reel' | 'carousel'; title: string; caption: string; hook: string | null
  status: string; brief_id: string | null; locked: boolean
  moment_id: string | null; pillar_id: string | null; tier: Tier; count: number; deal: 'barter' | 'paid'; boost: boolean
  window: { from: string; to: string; hours: string; basis: string }
  deliverables: { label: string; stories: number; cuts: { kind: string; label: string }[]; usage: string; main: Record<string, number> }
  pack: { title: string; concept: string; hook: string; beats: string[]; shots: string[]; caption: string; story_frames: string[]; ad_cut: string; written: boolean }
  creators: CalCreator[]
  budget: { low_cents: number; high_cents: number; basis_n: number; note?: string } | null
  kpi: { metric: string; label: string; target: number | null; basis: string }
}
export interface Calendar {
  plan_id: string | null; period?: string; start?: string; end?: string; countries?: string[]; budget_band?: Budget; goal?: CalGoal
  signals?: Signals; mix?: Mix; moments?: Moment[]; pillars?: Pillar[]; show_prices?: boolean; items?: Shoot[]
  budget_total?: { low_cents: number; high_cents: number } | null; regen_cost?: number; cost_month?: number
}
export interface MomentsSetup {
  start: string; end: string; countries: string[]; moments: Moment[]; ai_moments: Moment[]; has_report: boolean
  cost: number; costs: Record<'month' | 'quarter' | 'year', number>; balance: number
}
export interface CalBody {
  period: 'month' | 'quarter' | 'year'; start?: string; countries: string[]; moment_ids: string[]; ai_moments: Moment[]
  detected?: Detected | null; products?: string; goal: CalGoal; budget: Budget; mix?: Partial<Mix>
}

const J = (method: string, b?: unknown): RequestInit => ({ method, body: b === undefined ? undefined : JSON.stringify(b) })
const B = '/ss/planner-calendar'

export const calendarApi = {
  moments: (period: string, start: string | undefined, countries: string[], sells?: string): Promise<MomentsSetup> =>
    fixturesOn() ? fx.moments(countries) : ssRaw(`${B}/moments?${new URLSearchParams({ period, ...(start ? { start } : {}), countries: countries.join(','), ...(sells ? { sells } : {}) })}`),
  create: (b: CalBody): Promise<{ job_id: string; cost?: number }> => fixturesOn() ? fx.create() : ssRaw(`${B}/jobs`, J('POST', b)),
  get: (planId?: string): Promise<Calendar> => fixturesOn() ? fx.get() : ssRaw(`${B}${planId ? `?plan_id=${planId}` : ''}`),
  swap: (planId: string, itemId: string, remove: string): Promise<Shoot> =>
    fixturesOn() ? fx.swap(itemId, remove) : ssRaw(`${B}/${planId}/items/${itemId}/swap`, J('POST', { remove })),
  mix: (planId: string, m: Partial<Mix>): Promise<{ mix: Mix }> => fixturesOn() ? fx.mix(m) : ssRaw(`${B}/${planId}/mix`, J('PATCH', m)),
  regenerate: (planId: string, itemId: string, note?: string): Promise<Shoot> =>
    fixturesOn() ? fx.regen(itemId) : ssRaw(`${B}/${planId}/items/${itemId}/regenerate`, J('POST', { note })),
  move: (itemId: string, date: string) => fixturesOn() ? fx.move(itemId, date) : ssRaw(`/ss/planner/items/${itemId}`, J('PATCH', { date })),
  pricing: (s: Shoot) => fixturesOn() ? Promise.resolve({ id: 'pr-cal', status: 'sent' }) : ssRaw('/ss/pricing-requests', J('POST', {
    items: s.creators.filter((c) => c.profile_id).slice(0, Math.max(s.count, 1)).map((c) => ({
      profile_id: c.profile_id, deliverables: { ...s.deliverables.main, story: s.deliverables.stories }, month: s.date.slice(0, 7),
      usage_rights: s.deliverables.usage, notes: s.pack.title,
    })),
    note: `Content calendar: ${s.pack.title}, ${s.date}`,
  })),
  /** One request for a whole month: every picked creator once, deliverables summed across their shoots. */
  pricingMonth: (shoots: Shoot[], month: string) => {
    const by = new Map<string, { profile_id: string; deliverables: Record<string, number>; usage_rights: string; notes: string[] }>()
    for (const s of shoots) for (const c of s.creators.filter((c) => c.profile_id).slice(0, Math.max(s.count, 1))) {
      const r = by.get(c.profile_id!) || { profile_id: c.profile_id!, deliverables: {}, usage_rights: s.deliverables.usage, notes: [] }
      for (const [k, v] of Object.entries({ ...s.deliverables.main, story: s.deliverables.stories })) r.deliverables[k] = (r.deliverables[k] || 0) + v
      if (s.deliverables.usage.startsWith('paid')) r.usage_rights = s.deliverables.usage
      r.notes.push(s.pack.title); by.set(c.profile_id!, r)
    }
    return fixturesOn() ? Promise.resolve({ id: 'pr-cal-month', status: 'sent' }) : ssRaw('/ss/pricing-requests', J('POST', {
      items: [...by.values()].map((r) => ({ profile_id: r.profile_id, deliverables: r.deliverables, month, usage_rights: r.usage_rights, notes: r.notes.join('; ') })),
      note: `Content calendar: ${month}, ${shoots.length} shoots`,
    }))
  },
  brief: (ids: string[]): Promise<{ job_id: string }> => fixturesOn() ? Promise.resolve({ job_id: 'job-brief' }) : ssRaw('/ss/briefs/draft', J('POST', { plan_item_ids: ids })),
}

export const TIER_LABEL: Record<Tier, string> = { nano: 'Nano', micro: 'Micro', mid: 'Mid', macro: 'Macro' }
export const TIER_RANGE: Record<Tier, string> = { nano: '1K to 10K', micro: '10K to 100K', mid: '100K to 500K', macro: '500K plus' }
export const BUDGET_LABEL: Record<Budget, string> = { none: 'Barter only', under_10k: 'Under 10K', '10k_50k': '10K to 50K', over_50k: '50K plus' }

/* ── fixtures ─────────────────────────────────────────────────────────── */
const M = (id: string, date: string, name: string, weight: Moment['weight'], approx: boolean, book: string, brief: string, days: number,
  extra: Partial<Moment> = {}): Moment => ({ id, date, end: null, name, weight, approx, kind: 'national', countries: ['UAE'], source: 'calendar', why: null,
  book_by: book, brief_by: brief, days_to_book: days, late: days < 0, ...extra })
const MOMS: Moment[] = [
  M('m1', '2027-01-04', 'Back to school, second term', 'light', true, '2026-12-14', '2026-12-21', 1, { kind: 'school' }),
  M('m2', '2027-02-08', 'Ramadan', 'ramadan', true, '2026-12-14', '2026-12-28', 1, { end: '2027-03-09', kind: 'religious', countries: ['UAE', 'Saudi Arabia'] }),
  M('m3', '2027-02-14', "Valentine's Day", 'standard', false, '2027-01-17', '2027-01-24', 35, { kind: 'seasonal', countries: ['UAE', 'Saudi Arabia'] }),
  M('m4', '2027-02-22', 'Saudi Founding Day', 'major', false, '2027-01-11', '2027-01-25', 29, { countries: ['Saudi Arabia'] }),
  M('m5', '2027-03-10', 'Eid al-Fitr', 'major', true, '2027-01-27', '2027-02-10', 45, { end: '2027-03-12', kind: 'religious', countries: ['UAE', 'Saudi Arabia'] }),
  M('m6', '2027-03-21', "Mother's Day", 'standard', false, '2027-02-21', '2027-02-28', 70, { kind: 'seasonal' }),
]
const AI: Moment[] = [M('a1', '2027-03-08', "International Women's Day", 'light', false, '2027-02-15', '2027-02-22', 64,
  { kind: 'interest', source: 'ai', why: 'Women founders and chefs from your kitchens, filmed by creators' })]
const cr = (u: string, f: number, tier: Tier, cents: number | null, views: number | null, loc = 'Dubai'): CalCreator => ({
  profile_id: 'p-' + u, username: u, full_name: null, avatar: null, followers: f, tier, er_pct: 3.4, avg_views: views, location: loc,
  reasons: ['Creates food content', 'Engagement above creators of the same size'],
  price: cents ? { cents, deliverable: 'reel', label: `⃃${(cents / 100).toLocaleString('en')}` } : null })
const POOL = [cr('cheeseful.layla', 48200, 'micro', 350000, 21000), cr('dxb.bites', 31500, 'micro', 280000, 14800), cr('eatwithomar', 72400, 'micro', 520000, 33100),
  cr('riyadh.plates', 188000, 'mid', 1200000, 61000, 'Riyadh'), cr('saraeats.ae', 6400, 'nano', 90000, 3900), cr('fork.and.dune', 8900, 'nano', 110000, 5200)]
type FxPack = Pick<Shoot['pack'], 'concept' | 'hook' | 'beats' | 'shots' | 'caption' | 'story_frames' | 'ad_cut'>
const fp = (concept: string, hook: string, beats: string[], shots: string[], caption: string, story_frames: string[], ad_cut: string): FxPack =>
  ({ concept, hook, beats, shots, caption, story_frames, ad_cut })
const PACK: Record<string, FxPack> = {
  s1: fp('A parent packs a mini pizza into the lunchbox on the first school morning back.', 'Lunchbox snaps open, a mini pizza slides in, the bell rings',
    ['Alarm, school uniform on the chair', 'Mini pizza goes into the lunchbox', 'School gate wave goodbye', 'Lunch break, the box opens, friends lean in'],
    ['Alarm clock at 6:30', 'Hands packing the lunchbox', 'Car ride, backpack on the seat', 'School gate wave', 'Lunchbox reveal at break', 'Logo on the box'],
    'Second term, sorted from the first morning.', ['Poll: what is in your lunchbox', 'Morning rush behind the scenes', 'Order for tomorrow'], 'Lunchbox snap, gate wave, offer in 15 seconds'),
  s2: fp('A creator tests the late night two for one with a friend after a long day.', 'Two boxes land at once, clock reads 23:40',
    ['Clock shows late night', 'Doorbell, two boxes arrive', 'Split the deal, one line on the offer', 'Side by side first bites'],
    ['Phone clock close up', 'Door opening, two boxes', 'Sofa top shot', 'Creator to camera, one line', 'Two first bites', 'Logo on the box'],
    'Two for one after eleven. Who are you splitting it with.', ['Poll: late night or early dinner', 'Unboxing both', 'Swipe to order'], 'Two boxes, clock, offer in 15 seconds'),
  s3: fp('A creator tries the kunafa pizza for the first time, on camera, no cuts.', 'Fork breaks the kunafa crust, syrup drips, eyes go wide',
    ['Box opens on the kunafa pizza', 'First bite, honest reaction', 'One line on the taste', 'Rate it out of ten'],
    ['Macro of the crust break', 'Syrup drip slow motion', 'Reaction close up', 'Score card to camera', 'Logo on the box'],
    'First bite of kunafa pizza. Honest score inside.', ['Poll: sweet pizza yes or no', 'Reaction outtakes', 'Order to try it'], 'Crust break, reaction, offer in 6 seconds'),
  s4: fp('A creator hosts friends for iftar and the sharing box is the centre of the table.', 'Dates on the table, the adhan, the box lid lifts',
    ['Table set before sunset', 'Adhan, dates and water first', 'Sharing box lands in the middle', 'Everyone digs in, close on the logo'],
    ['Sunset through the window', 'Dates and water close up', 'Top shot of the iftar table', 'Creator to camera, one line', 'Hands reaching in', 'Logo on the box'],
    'Iftar for six, sorted. Which box is yours.', ['Poll: which box for iftar', 'Setting the table', 'Order before sunset'], 'Sunset, table reveal, logo and offer in 15 seconds'),
  s5: fp('A couple makes date night at home around the heart shaped crust.', 'The lid opens on a heart shaped pizza, candles flicker',
    ['Candles lit at home', 'Heart shaped box arrives', 'Lid opens, the reveal', 'Two slices, two smiles'],
    ['Candle close up', 'Door, heart box handover', 'Lid reveal top shot', 'Couple hands only, sharing a slice', 'Logo on the box'],
    'Date night, heart shaped. Tag your person.', ['Poll: in or out for Valentine', 'Table setup', 'Order the heart box'], 'Heart reveal, candles, offer in 15 seconds'),
  s6: fp('A Saudi family gathers for Founding Day and the box sits beside the traditional dishes.', 'Founding Day colours on the table, the box opens in the middle',
    ['Family arrives in the afternoon', 'Traditional dishes and the box side by side', 'Grandfather tells one short story', 'Everyone shares, close on the logo'],
    ['Table in Founding Day colours', 'Family greeting at the door', 'Top shot, dishes and box', 'Grandfather story, one line', 'Logo on the box'],
    'Founding Day, around one table.', ['Poll: favourite Founding Day dish', 'Family setup', 'Order for the gathering'], 'Family table, box, offer in 15 seconds'),
  s7: fp('Three generations gather on Eid morning and the kids hand out the slices.', 'Eid greetings at the door, kids run in carrying the box',
    ['Eid morning greetings', 'Kids carry the box in', 'Grandmother gets the first slice', 'Whole family toast, close on the logo'],
    ['Door greetings, Eid outfits', 'Kids running with the box', 'Grandmother first slice', 'Wide family table', 'Logo on the box'],
    'Eid Mubarak from our table to yours.', ['Poll: Eid lunch plans', 'Kids handing out slices', 'Order for Eid'], 'Eid greeting, family table, offer in 15 seconds'),
  s8: fp('Kids make mum a pizza breakfast in bed for Mother\'s Day.', 'Small hands press toppings on, a note says for mum',
    ['Kids sneak into the kitchen', 'Toppings go on, a little messy', 'Tray with a handwritten note', 'Mum wakes up, the surprise'],
    ['Small hands, toppings close up', 'Handwritten note for mum', 'Tray carried down the hall', 'Mum reaction', 'Logo on the box'],
    "Mother's Day, made by small hands.", ['Poll: what did you make for mum', 'Kitchen mess outtakes', 'Order for mum'], 'Note, tray, reaction, offer in 15 seconds'),
}
const shoot = (id: string, date: string, mid: string | null, title: string, tier: Tier, count: number, boost: boolean, pick: number[], extra: Partial<Shoot> = {}): Shoot => {
  const creators = pick.map((i) => POOL[i])
  const per = creators.map((c) => (c.price?.cents || 0) + 60000 * 3).sort((a, b) => a - b)
  const views = creators.map((c) => c.avg_views || 0).sort((a, b) => a - b)
  const pk = PACK[id] || PACK.s3
  return {
    id, date, time: '20:00', type: 'reel', title, caption: pk.caption, hook: pk.hook,
    status: 'draft', brief_id: null, locked: false, moment_id: mid, pillar_id: 'p0', tier, count, deal: tier === 'nano' ? 'barter' : 'paid', boost,
    window: { from: date, to: date, hours: mid === 'm2' ? 'after iftar, 20:00 to 23:00' : '20:00 to 22:00', basis: 'your Account Intelligence report' },
    deliverables: { label: '1 reel + 3 stories', stories: 3, main: { reel: 1 }, usage: boost ? 'paid_90d' : 'organic_30d',
      cuts: [{ kind: 'stories', label: '3 stories from the same shoot' }, { kind: 'ad', label: boost ? '15 second 9:16 ad cut for whitelisting' : '6 second teaser cut' }] },
    pack: { title, ...pk, written: true },
    creators, budget: tier === 'nano' ? { low_cents: 0, high_cents: per.slice(-count).reduce((a, b) => a + b, 0), basis_n: per.length, note: 'barter first, paid if they ask' }
      : { low_cents: per.slice(0, count).reduce((a, b) => a + b, 0), high_cents: per.slice(-count).reduce((a, b) => a + b, 0), basis_n: per.length },
    kpi: { metric: 'views', label: 'Views', target: views.slice(0, count).reduce((a, b) => a + b, 0), basis: `average views of ${count} matched creators` },
    ...extra,
  }
}
const CAL = (): Calendar => ({
  plan_id: 'cal-1', period: 'quarter', start: '2027-01-01', end: '2027-03-31', countries: ['UAE', 'Saudi Arabia'], budget_band: '10k_50k', goal: 'awareness',
  signals: { has_report: true, posts_per_week: 3, best_hour: 20, best_days: ['Thu', 'Sat', 'Tue'], basis: 'your Account Intelligence report' },
  mix: { brand: 13, ugc: 5, boost: 3 }, moments: [...MOMS, ...AI],
  pillars: [{ id: 'p0', name: 'Sharing boxes', kind: 'category', detail: 'Family and friends boxes', products: ['Iftar box for six', 'Cheese stuffed crust'] },
    { id: 'p1', name: 'Late night deals', kind: 'offer', detail: 'After 10pm', products: ['Two for one after 10pm'] },
    { id: 'p2', name: 'New flavours', kind: 'launch', detail: 'Seasonal menu', products: ['Kunafa dessert pizza'] }],
  show_prices: true,
  items: [
    shoot('s1', '2027-01-03', 'm1', 'Lunchbox hero, school run edition', 'micro', 3, true, [0, 1, 2]),
    shoot('s2', '2027-01-14', null, 'Late night two for one test', 'micro', 3, false, [1, 2, 0], { pillar_id: 'p1' }),
    shoot('s3', '2027-01-23', null, 'Kunafa pizza first bite', 'nano', 4, false, [4, 5, 0], { pillar_id: 'p2' }),
    shoot('s4', '2027-02-07', 'm2', 'Iftar for six, one box', 'mid', 2, true, [3, 2, 0]),
    shoot('s5', '2027-02-13', 'm3', 'Heart shaped crust date night', 'micro', 3, true, [0, 2, 1]),
    shoot('s6', '2027-02-21', 'm4', 'Founding Day family table', 'mid', 2, true, [3, 2, 1]),
    shoot('s7', '2027-03-09', 'm5', 'Eid gathering, three generations', 'mid', 2, true, [3, 0, 2]),
    shoot('s8', '2027-03-20', 'm6', 'Kids cook for mum', 'micro', 3, false, [1, 0, 2]),
  ],
  budget_total: null, regen_cost: 0, cost_month: 40,
})
let cal: Calendar | null = null
const state = () => (typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('state') || '')
const fx = {
  moments: async (countries: string[]): Promise<MomentsSetup> => ({
    start: '2027-01-01', end: '2027-03-31', countries, has_report: state() !== 'noreport',
    moments: MOMS.filter((m) => m.countries.some((c) => countries.map((x) => x === 'AE' ? 'UAE' : x === 'SA' ? 'Saudi Arabia' : x).includes(c))),
    ai_moments: AI, cost: 100, costs: { month: 40, quarter: 100, year: 320 }, balance: state() === 'credits' ? 12 : 840,
  }),
  create: async () => { if (state() === 'credits') throw new SsCreditsError('Not enough credits', 100, 12); return { job_id: 'job-cal' } },
  get: async (): Promise<Calendar> => {
    if (state() === 'empty') return { plan_id: null }
    cal = cal || CAL()
    const c = { ...cal, signals: state() === 'noreport' ? { has_report: false, posts_per_week: 3, best_hour: 20, best_days: ['Thu', 'Sat', 'Tue'], basis: 'region and category defaults' } : cal.signals }
    const items = c.items || []
    return { ...c, budget_total: { low_cents: items.reduce((a, s) => a + (s.budget?.low_cents || 0), 0), high_cents: items.reduce((a, s) => a + (s.budget?.high_cents || 0), 0) } }
  },
  swap: async (id: string, remove: string): Promise<Shoot> => {
    const s = cal!.items!.find((x) => x.id === id)!
    const next = POOL.find((p) => !s.creators.some((c) => c.username === p.username))
    s.creators = [...s.creators.filter((c) => c.username !== remove), ...(next ? [next] : [])]
    return s
  },
  mix: async (m: Partial<Mix>) => { cal!.mix = { ...cal!.mix!, ...m }; return { mix: cal!.mix! } },
  regen: async (id: string): Promise<Shoot> => {
    await new Promise((r) => setTimeout(r, 900))
    const s = cal!.items!.find((x) => x.id === id)!
    s.pack = { ...s.pack, title: 'Majlis night, the box goes round', hook: 'The lid lifts and steam fills the frame', concept: 'A creator hosts a majlis evening and passes the box around the circle.' }
    s.title = s.pack.title
    return s
  },
  move: async (id: string, date: string) => { const s = cal!.items!.find((x) => x.id === id)!; s.date = date; return { item: s } },
}
