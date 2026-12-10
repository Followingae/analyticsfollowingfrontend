/**
 * Local fixtures for the self-serve modules (development only, behind fixturesOn()).
 * Shapes match ssApi.ts. State lives in memory so switches, drags and drafts behave.
 */
import type {
  AccountReport, AccountStatus, Brief, BriefSummary, CompetitorsResponse, MatchResponse, MentionsResponse, ModuleKey,
  PlanItem, PlannerResponse, SsBilling, SsModule, SsOverview, ContentType,
} from './ssApi'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const iso = (d: Date) => d.toISOString().slice(0, 10)

const modules: SsModule[] = [
  { key: 'account', status: 'on', monthly_credits: 80, badge: null, renews_at: '2027-01-10' },
  { key: 'mentions', status: 'on', monthly_credits: 80, badge: 3, renews_at: '2027-01-10' },
  { key: 'competitors', status: 'off', monthly_credits: 100, unit_credits: 150, unit_label: 'to build' },
  { key: 'planner', status: 'on', monthly_credits: 0, unit_credits: 100, unit_label: 'a quarter' },
  { key: 'match', status: 'on', monthly_credits: 0, unit_credits: 10, unit_label: 'a search' },
  { key: 'briefs', status: 'on', monthly_credits: 0, unit_credits: 20, unit_label: 'a draft' },
]

let balance = 820

const TITLES: [ContentType, string, string][] = [
  ['Reel', 'Product in the first second', 'Your reels that show the product in the first second reach 64% more people.'],
  ['Carousel', 'Five ways to wear it', 'Carousels hold attention longest on your account: 2.4 swipes on average.'],
  ['Story', 'Behind the counter', 'Stories with a poll get twice the replies.'],
  ['Post', 'New in this week', 'Tuesday 9 pm is your best hour.'],
  ['Reel', 'Creator unboxing', 'Posts made with a creator lift your reach 41%.'],
  ['Carousel', 'Before and after', 'Your best carousels show a result in the first slide.'],
  ['Reel', 'Ten second tutorial', 'Short tutorials are the format your rivals do not post.'],
  ['Story', 'Ask us anything', 'Question stickers bring the most DMs.'],
]

function makePlan(): PlanItem[] {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const out: PlanItem[] = []
  let n = 0
  for (let m = 0; m < 3; m++) {
    for (const day of [2, 5, 8, 11, 14, 17, 20, 23, 26, 28]) {
      const d = new Date(start.getFullYear(), start.getMonth() + m, day)
      const [type, title, why] = TITLES[n % TITLES.length]
      out.push({ id: `p${n}`, date: iso(d), time: n % 3 === 0 ? '21:00' : n % 3 === 1 ? '19:30' : '12:00', type, title,
        caption: `${title}. Drafted by Following from what works on your account.`, why, status: n < 3 ? 'approved' : 'draft' })
      n++
    }
  }
  return out
}

let plan: PlanItem[] = makePlan()
const briefs: Brief[] = [
  { id: 'b1', title: 'January creator push', status: 'quote_ready', updated_at: '2026-12-08', creators: 5, posts: 8 },
  { id: 'b2', title: 'Ramadan collection', status: 'sent', updated_at: '2026-12-04', creators: 3, posts: 6 },
]

const av = (i: number) => `https://i.pravatar.cc/240?img=${i}`

const report: AccountReport = {
  headline_insights: [
    { value: '+64% reach', label: 'when the product shows in the first second' },
    { value: '+41% reach', label: 'on posts made with a creator' },
    { value: '9 pm', label: 'your best hour, Tuesday your best day' },
  ],
  best_time: '21:00', best_day: 'Tuesday',
  heatmap: Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) =>
    Math.max(0, Math.min(1, (h >= 18 && h <= 22 ? 0.7 : h >= 11 && h <= 14 ? 0.45 : 0.12) + (d === 1 ? 0.25 : 0) - Math.abs(21 - h) * 0.01)))),
  format_mix: [
    { type: 'Reel', share_pct: 46, avg_reach: 18200 }, { type: 'Carousel', share_pct: 24, avg_reach: 9400 },
    { type: 'Post', share_pct: 18, avg_reach: 6100 }, { type: 'Story', share_pct: 12, avg_reach: 3900 },
  ],
  top_posts: Array.from({ length: 6 }, (_, i) => ({ shortcode: `C${i}xYz`, thumb: `https://picsum.photos/seed/ss${i}/400/500`,
    type: (['Reel', 'Carousel', 'Post'] as ContentType[])[i % 3], reach: 32000 - i * 3500, likes: 2100 - i * 200, posted_at: '2026-11-1' + i })),
  what_lifts: [
    { label: 'Product in the first second', lift_pct: 64 }, { label: 'Made with a creator', lift_pct: 41 },
    { label: 'Posted between 8 and 10 pm', lift_pct: 28 }, { label: 'Arabic caption first', lift_pct: 17 },
  ],
  changes_since_last: ['Reach up 12% on last month', 'Reels now 46% of your posts, up from 31%'],
  generated_at: '2026-12-09T08:00:00Z', collab_lift_pct: 41,
  history: [{ generated_at: '2026-11-09', headline: 'Reels lift reach 38%' }, { generated_at: '2026-10-09', headline: 'Tuesday is your best day' }],
}

const mentions: MentionsResponse = {
  summary: { count_month: 14, month_label: 'November', stories_saved: null, value_cents: 4_800_000, creators: 14 },
  items: Array.from({ length: 9 }, (_, i) => ({
    id: `m${i}`, username: ['naghamnz', 'noreen_blogs', 'uroojzafarkhan', 'rob_sha_life', 'ruchikamble', 'imahimunawar', 'sara.dxb', 'layla.eats', 'omarfits'][i],
    full_name: null, avatar: av(i + 10), followers: [86000, 42000, 120000, 15000, 64000, 23000, 9800, 31000, 54000][i],
    shortcode: `M${i}abc`, type: (['reel', 'post', 'reel', 'story', 'post', 'reel', 'post', 'reel', 'story'] as const)[i],
    posted_at: `2026-11-${String(3 + i * 3).padStart(2, '0')}`, media_url: `https://picsum.photos/seed/men${i}/600/750`,
    est_value_cents: [600000, 300000, 900000, 120000, 450000, 200000, 90000, 250000, 400000][i],
    status: i === 0 ? 'asked' : 'new', in_our_database: i % 2 === 0,
  })),
  last_pulled_at: '2026-12-08T06:00:00Z',
}

let competitors: CompetitorsResponse = { state: 'none', share_of_voice: [], rivals: [], their_creators: [], gaps: [] }

const readyCompetitors = (): CompetitorsResponse => ({
  state: 'ready', month_label: 'November', scope_label: 'Dubai beauty',
  share_of_voice: [
    { username: 'you', label: 'You', share_pct: 22, is_you: true, logo: av(5) },
    { username: 'fentybeauty', label: 'Fenty', share_pct: 31, logo: av(6) },
    { username: 'hudabeauty', label: 'Huda', share_pct: 18, logo: av(7) },
    { username: 'kayali', label: 'Kayali', share_pct: 14, logo: av(8) },
    { username: 'charlottetilbury', label: 'C. Tilbury', share_pct: 9, logo: av(9) },
    { username: 'narsissist', label: 'NARS', share_pct: 4, logo: av(11) },
  ],
  rivals: ['fentybeauty', 'hudabeauty', 'kayali'].map((u, i) => ({
    username: u, full_name: ['Fenty Beauty', 'Huda Beauty', 'Kayali'][i], logo: av(6 + i), followers: [12_400_000, 54_000_000, 3_100_000][i],
    posts_per_week: [9, 14, 5][i], creators_count: [31, 22, 12][i], creators_per_month: [9, 6, 3][i], rehire_rate: [0.42, 0.3, 0.25][i],
    top_posts: Array.from({ length: 3 }, (_, k) => ({ shortcode: `R${i}${k}`, thumb: `https://picsum.photos/seed/r${i}${k}/300/375`, type: 'Reel' as ContentType, reach: 120000 - k * 20000 })),
  })),
  their_creators: Array.from({ length: 6 }, (_, i) => ({ id: `c${i}`, username: ['lina.glow', 'beautybyrana', 'dxbmakeup', 'hessa', 'mira.k', 'yasmin.art'][i],
    avatar: av(20 + i), followers: [86000, 42000, 120000, 15000, 64000, 23000][i], brands: [['Fenty'], ['Fenty', 'Huda'], ['Huda'], ['Kayali'], ['Fenty'], ['Kayali', 'Huda']][i] })),
  gaps: ['Nobody posts Arabic tutorials', 'Fenty rehires 4 creators every month. 17 of their creators are in our database.'],
  updated_at: '2026-12-09T06:00:00Z',
})

const match: MatchResponse = {
  search_id: 's1',
  results: Array.from({ length: 9 }, (_, i) => ({
    id: `cr${i}`, username: ['naghamnz', 'noreen_blogs', 'uroojzafarkhan', 'lina.glow', 'beautybyrana', 'dxbmakeup', 'hessa', 'mira.k', 'yasmin.art'][i],
    full_name: ['Nagham', 'Noreen', 'Urooj Zafar', 'Lina', 'Rana', 'DXB Makeup', 'Hessa', 'Mira', 'Yasmin'][i], avatar: av(30 + i),
    followers: [86000, 42000, 120000, 51000, 38000, 140000, 22000, 61000, 17000][i], location: i % 3 === 2 ? 'Sharjah' : 'Dubai',
    niche: ['Beauty', 'Skincare', 'Lifestyle', 'Beauty', 'Makeup', 'Makeup', 'Lifestyle', 'Skincare', 'Art'][i], score: 94 - i * 3,
    reasons: ['Audience 71% women in the UAE', 'Posts beauty reels weekly', 'Mentioned you in November'].slice(0, 2 + (i % 2)),
    sell_price_cents: i % 3 === 0 ? null : 250000 + i * 50000,
  })),
}

const billing = (): SsBilling => ({
  plan: { key: 'growth', label: 'Growth', status: 'active', interval: 'monthly', price_cents: 350000, renews_at: '2027-01-10', cancel_at_period_end: false },
  credits: { balance, included_month: 1200, next_charge: 160, next_charge_at: '2027-01-10' },
  usage: [
    { module: 'account', label: 'Account Intelligence', credits: 80 }, { module: 'mentions', label: 'Free mentions', credits: 80 },
    { module: 'competitors', label: 'Competitors', credits: 150 }, { module: 'planner', label: 'Content Planner', credits: 100 },
    { module: 'match', label: 'Creator Match', credits: 40 }, { module: 'briefs', label: 'Briefs', credits: 20 },
  ],
  ledger: [
    { id: 'l1', at: '2026-12-09', action: 'match_search', label: 'Creator Match search', credits: -10 },
    { id: 'l2', at: '2026-12-08', action: 'brief_draft', label: 'Brief draft', credits: -20 },
    { id: 'l3', at: '2026-12-01', action: 'planner_quarter', label: 'Planner, a quarter', credits: -100 },
    { id: 'l4', at: '2026-12-01', action: 'plan', label: 'Growth plan, December', credits: 1200 },
  ],
  plans: [
    { key: 'starter', label: 'Starter', monthly_cents: 150000, annual_cents: 1500000, credits_month: 400 },
    { key: 'growth', label: 'Growth', monthly_cents: 350000, annual_cents: 3500000, credits_month: 1200, current: true },
    { key: 'pro', label: 'Pro', monthly_cents: 750000, annual_cents: 7500000, credits_month: 3000 },
  ],
  topups: [{ key: '500', credits: 500, price_cents: 49900 }, { key: '1500', credits: 1500, price_cents: 129900 }],
  payment_method: { brand: 'Visa', last4: '4242', exp: '08/28' }, can_manage_card: true,
})

let account: AccountStatus = { state: 'ready', username: 'yourbrand', followers: 214000, posts_total: 12, posts_read: 12, avatar: av(5) }

export async function fixture<T>(path: string, init: RequestInit = {}): Promise<T> {
  await wait(350)
  const method = (init.method || 'GET').toUpperCase()
  const body = init.body ? JSON.parse(String(init.body)) : {}
  const p = path.split('?')[0]
  const ok = (v: unknown) => v as T

  if (p === '/ss/overview') {
    return ok({
      plan: { key: 'growth', label: 'Growth', credits_month: 1200, interval: 'monthly', renews_at: '2027-01-10' },
      credits: { balance, next_charge: modules.filter((m) => m.status === 'on').reduce((a, m) => a + m.monthly_credits, 0), next_charge_at: '2027-01-10' },
      checklist: { instagram_connected: account.state !== 'none', first_report: account.state === 'ready', module_tried: true },
      modules,
    } satisfies SsOverview)
  }
  const mod = p.match(/^\/ss\/modules\/(\w+)$/)
  if (mod && method === 'POST') {
    const m = modules.find((x) => x.key === (mod[1] as ModuleKey))!
    m.status = body.on ? 'on' : 'off'
    return ok(m)
  }
  if (p === '/ss/account/status') return ok(account)
  if (p === '/ss/account/connect') { account = { state: 'reading', username: body.username, posts_total: 12, posts_read: 0 }
    setTimeout(() => { account = { ...account, state: 'ready', posts_read: 12 } }, 4000); return ok(account) }
  if (p === '/ss/account/report') return ok(report)
  if (p === '/ss/mentions') return ok(mentions)
  if (p.startsWith('/ss/mentions/')) return ok({ ok: true })
  if (p === '/ss/competitors/suggest') return ok({ items: readyCompetitors().rivals.map((r) => ({ username: r.username, full_name: r.full_name, avatar: r.logo, followers: r.followers, category: 'Beauty' }))
    .concat([{ username: 'charlottetilbury', full_name: 'Charlotte Tilbury', avatar: av(9), followers: 6_000_000, category: 'Beauty' }, { username: 'narsissist', full_name: 'NARS', avatar: av(11), followers: 8_000_000, category: 'Beauty' }]) })
  if (p === '/ss/competitors' && method === 'POST') {
    balance -= 150
    competitors = { ...readyCompetitors(), state: 'building', job: { state: 'running', steps: [
      { label: 'Read your profile', state: 'done', log: 'Beauty, Dubai, 214K followers', meta: 'profile' },
      { label: 'Pull their posts', state: 'running' }, { label: 'Write the read', state: 'pending' }] } }
    setTimeout(() => { competitors = readyCompetitors() }, 5000)
    return ok(competitors)
  }
  if (p === '/ss/competitors') return ok(competitors)
  if (p === '/ss/planner/generate') { plan = makePlan(); balance -= 100; return ok({ plan: { id: 'pl1', period: body.period, start: plan[0].date }, items: plan } satisfies PlannerResponse) }
  if (p === '/ss/planner/items') return ok({ plan: { id: 'pl1', period: 'quarter', start: plan[0]?.date }, items: plan } satisfies PlannerResponse)
  const pi = p.match(/^\/ss\/planner\/items\/(\w+)(\/to-brief)?$/)
  if (pi) {
    const it = plan.find((x) => x.id === pi[1])!
    if (pi[2]) it.status = 'in_brief'
    else Object.assign(it, body)
    return ok(it)
  }
  if (p === '/ss/match/search') { balance -= 10; await wait(900); return ok(match) }
  if (p.startsWith('/ss/match/')) return ok({ ok: true })
  if (p === '/ss/briefs') return ok({ items: briefs.map(({ id, title, status, updated_at, creators, posts }) => ({ id, title, status, updated_at, creators, posts }) as BriefSummary) })
  if (p === '/ss/briefs/draft') {
    balance -= 20
    const b: Brief = { id: `b${briefs.length + 1}`, title: 'Creator campaign, January', status: 'draft', updated_at: iso(new Date()), creators: 3, posts: 6,
      objective: 'Lift reach with creator reels that show the product in the first second.',
      audience: 'Women 22 to 34 in Dubai and Abu Dhabi who follow beauty creators.',
      key_messages: ['Made for Gulf weather', 'Show it on skin in the first second', 'Arabic caption first'],
      deliverables: [{ type: 'Reel', count: 3 }, { type: 'Story', count: 3 }], timeline: 'Posts go live 6 to 20 January', budget_band: `⃃10K to ⃃25K`,
      dos: ['Natural light', 'Tag the brand in the first line'], donts: ['No discount codes', 'No competitor products in frame'],
      creators_list: match.results.slice(0, 3).map((c) => ({ id: c.id, username: c.username, avatar: c.avatar })) }
    briefs.unshift(b)
    return ok(b)
  }
  const bm = p.match(/^\/ss\/briefs\/(\w+)(\/send)?$/)
  if (bm) {
    let b = briefs.find((x) => x.id === bm[1])
    if (!b) return ok(null)
    if (!b.objective) b = Object.assign(b, { objective: 'Grow awareness for the collection.', audience: 'Women 22 to 34 in the UAE.', key_messages: ['New collection'], deliverables: [{ type: 'Reel', count: 2 }], timeline: 'January', dos: [], donts: [] })
    if (bm[2]) b.status = 'sent'
    else if (method === 'PATCH') Object.assign(b, body)
    return ok(b)
  }
  if (p === '/ss/upsell') return ok({ ok: true })
  if (p === '/ss/billing') return ok(billing())
  if (p.startsWith('/ss/billing/')) return ok({ ok: true, url: '#' })
  throw new Error(`No fixture for ${method} ${path}`)
}
