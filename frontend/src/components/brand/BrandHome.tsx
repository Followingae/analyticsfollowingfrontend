'use client'

/**
 * Home, for a brand, in the merchant home's language (founder, 20 Nov 2026: "I like the new
 * dashboard you created for the Partner Lead trial, can we have similar for our ACTUAL
 * platform"). Whitespace, a cloud, icons, almost no words.
 *
 * The cloud says the ONE thing that matters right now, in this order of who is waiting on
 * whom: a proposal or quote waiting on them, content waiting for their approval, results in
 * from a campaign that just finished, a campaign running, or nothing pending (find
 * creators). Under it, four bold tiles with one number each, every one a door, and a slim
 * Inflink card for posting a creator RFP. A number we could not load is a dash, never a
 * confident zero.
 *
 * `?scene=quote|content|report|live|quiet|multi` renders the cloud with sample values, so each
 * state can be reviewed on one account. The self-serve modules add `mentions|plan|insight|intel`
 * (HomeIntel.tsx): their cards rank after the four above. Under the cloud, one bento grid
 * (founder, 11 Dec 2026): the four numbers, then a tile per module on a MetalForge card effect
 * and one quiet tile for the managed pitch. At phone width it is one column in urgency order.
 */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight, FileText, Megaphone, PlayCircle, Users, Sparkles, Search, Crown, BarChart3, Send, Wallet, AlertTriangle,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Tile, LIME, FOREST, greetingWord } from '@/components/merchant/bits'
import { ShellHeader } from '@/components/merchant/MerchantShell'
import { useDashboardData } from '@/hooks/useDashboardData'
import { useUserStore, useSubscriptionData, useTeamData } from '@/stores/userStore'
import { planTierLabel } from '@/lib/plan-tier'
import { brandProposalViewApi } from '@/services/adminProposalMasterApi'
import { contentBrandApi, type ContentSummary } from '@/services/contentDeliveryApi'
import { campaignApi, type Campaign } from '@/services/campaignApiComplete'
import { inflinkApi, type RfpSummary } from '@/services/inflinkApi'
import { brandPoolApi } from '@/services/faAdminApi'
import { OpenQuotesCard } from '@/components/brand/OpenQuotesCard'
import { useViewOnly } from '@/lib/viewOnly'
import { useReviewCount } from '@/components/brand/review/ReviewQueue'
import { brandReviewApi } from '@/services/brandReviewApi'
import { useIntel, intelHeroes, INTEL_SAMPLE, IntelBento, isFirstRun, HOVER_TILE, spot, CreditsHero } from '@/components/brand/HomeIntel'

type Waiting = { id: string; title: string; cover?: string | null; quote: boolean; creators?: number | null }
type Hero = { icon: typeof Users; title: string; line: string; cta: string; href: string; cover?: string | null
              stats?: { value: string; label: string }[]; soon?: string }
type Scene = 'quote' | 'content' | 'report' | 'live' | 'quiet' | 'multi' | 'mentions' | 'plan' | 'insight' | 'intel' | 'store'
const WAITING = ['sent', 'in_review', 'more_requested']
const DASH = '–'
const RECENT_DAYS = 30

const compact = (n?: number | null) =>
  n == null ? DASH : Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)

export function BrandHome() {
  const { user } = useUserStore()
  const team = useTeamData()
  const subscription = useSubscriptionData()
  const { unlockedProfilesCount, profilesError, profilesLoading, refetchProfiles, activeCampaignsCount, campaignsError, campaignsLoading,
          teamsOverview } = useDashboardData()

  const [waiting, setWaiting] = useState<Waiting | null>(null)
  const [pending, setPending] = useState<number | null>(null)
  const [content, setContent] = useState<ContentSummary | null>(null)
  const [campaigns, setCampaigns] = useState<Campaign[] | null>(null)
  const [rfps, setRfps] = useState<RfpSummary[] | null>(null)
  const [loaded, setLoaded] = useState({ proposals: false, content: false, campaigns: false })
  const [scene, setScene] = useState<Scene | null>(null)
  /* The cashback pool, for brands that fund one. Only a low or empty pool is shown; a
     failed read shows nothing here rather than a frightening zero. */
  const [pool, setPool] = useState<{ available: number; funded: number } | null>(null)
  /* A viewer login (one client's proposal, read only) gets the cloud and nothing else:
     every tile and card below it opens a part of the platform it cannot use. */
  const { scoped: viewer } = useViewOnly()
  /* Content waiting on them over every kind of campaign, not managed content only. */
  const reviewCount = useReviewCount()
  /* Briefs from their own account, where the server has them on. */
  const [briefsOn, setBriefsOn] = useState(false)
  /* The self-serve modules: cloud candidates, doors, rows and the one strip. */
  const intel = useIntel()
  useEffect(() => { brandReviewApi.briefs().then(b => setBriefsOn(b.enabled)).catch(() => setBriefsOn(false)) }, [])

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('scene')
    if (s && ['quote', 'content', 'report', 'live', 'quiet', 'multi', 'mentions', 'plan', 'insight', 'intel', 'store'].includes(s)) setScene(s as Scene)

    brandProposalViewApi.listProposals({ limit: 50 })
      .then(r => {
        // The list endpoint returns flat summaries, not the detail shape the type names.
        type Row = { id: string; title: string; status: string; created_at: string; cover_image_url?: string | null
                     total_budget?: number | null; total_influencers?: number | null }
        const open = ((r.proposals || []) as unknown as Row[]).filter(p => WAITING.includes(p.status))
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        setPending(r.pending_count ?? open.length)
        const p = open[0]
        if (p) setWaiting({ id: p.id, title: p.title, cover: p.cover_image_url, quote: !p.total_budget,
                            creators: p.total_influencers ?? null })
      })
      .catch(() => setPending(null))
      .finally(() => setLoaded(l => ({ ...l, proposals: true })))
    contentBrandApi.summary()
      .then(setContent)
      .catch(() => setContent(null))
      .finally(() => setLoaded(l => ({ ...l, content: true })))
    campaignApi.listCampaigns({ limit: 50 })
      .then(r => setCampaigns(r?.data?.campaigns ?? []))
      .catch(() => setCampaigns(null))
      .finally(() => setLoaded(l => ({ ...l, campaigns: true })))
    brandPoolApi.balance().then((res: any) => {
      const d = res?.success ? res.data : null
      if (d) setPool({ available: d.available_aed ?? (d.available_cents ? d.available_cents / 100 : 0),
                       funded: d.total_funded_aed ?? (d.total_funded_cents ? d.total_funded_cents / 100 : 0) })
    }).catch(() => setPool(null))
    inflinkApi.listRfps()
      .then(r => setRfps(r.items))
      .catch(() => setRfps(null))
  }, [])

  const company = user?.company || teamsOverview?.team_info?.name || user?.first_name || ''
  const tier = planTierLabel(team?.subscription_tier || subscription?.tier || teamsOverview?.team_info?.subscription_tier)
  const awaiting = reviewCount ?? content?.awaiting_you ?? null
  const live = content?.live_campaigns ?? (campaignsError ? null : activeCampaignsCount)
  const ready = loaded.proposals && loaded.content && loaded.campaigns

  const running = (campaigns ?? []).filter(c => c.status === 'active')
    .sort((a, b) => (b.posts_count || 0) - (a.posts_count || 0))[0]
  const finished = (campaigns ?? []).filter(c => c.status === 'completed'
      && Date.now() - new Date(c.updated_at || c.end_date || c.created_at).getTime() < RECENT_DAYS * 86_400_000)
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())[0]

  /* Everything waiting, most urgent first; the top shows up to three. */
  const QUIET: Hero = briefsOn ? {
    icon: Sparkles, title: "You're all caught up", line: 'Tell us about your next campaign. We come back with a proposal.',
    cta: 'New brief', href: '/briefs?new=1', soon: 'Discover, coming soon',
  } : {
    icon: Sparkles, title: "You're all caught up", line: 'Post a brief and UAE creators send you their quotes.',
    cta: 'Post a brief', href: '/inflink/new', soon: 'Discover, coming soon',
  }
  const pendingList: Hero[] = []
  if (waiting) pendingList.push({
    icon: FileText, title: waiting.quote ? 'Your quote is ready' : 'Your proposal is ready',
    line: waiting.creators ? `${waiting.title} · ${waiting.creators} creators` : waiting.title,
    cta: 'Review', href: `/proposals/${waiting.id}`, cover: waiting.cover })
  if (awaiting && awaiting > 0) pendingList.push({
    icon: PlayCircle, title: `${awaiting} to approve`, line: content?.focus?.campaign_name ?? 'Across your campaigns',
    cta: 'Review content', href: '/content-review' })
  if (finished) pendingList.push({
    icon: BarChart3, title: 'Your results are in', line: finished.name,
    cta: 'See results', href: `/campaigns/${finished.id}`,
    stats: [{ value: compact(finished.total_reach), label: 'reach' }, { value: compact(finished.posts_count), label: 'posts' },
            { value: compact(finished.creators_count), label: 'creators' }] })
  if (running) pendingList.push({
    icon: Megaphone, title: `${running.name} is live`, line: 'Results update as creators post.',
    cta: 'Open campaign', href: `/campaigns/${running.id}`,
    stats: [{ value: compact(running.creators_count), label: 'creators' }, { value: compact(running.posts_count), label: 'posts so far' },
            { value: compact(running.total_reach), label: 'reach' }] })
  /* The modules' news ranks after everything above: a client waiting on us comes first. */
  if (!viewer) pendingList.push(...intelHeroes(intel))
  const real: Hero[] | null = !ready ? null : pendingList.length ? pendingList.slice(0, 3) : [QUIET]

  /* Review-only samples, one per state. Never shown without ?home=new&scene=. */
  const SAMPLE: Record<Exclude<Scene, 'multi' | 'intel' | 'store'>, Hero> = {
    ...INTEL_SAMPLE,
    quote: { icon: FileText, title: 'Your quote is ready', line: 'Ramadan 2027 · 14 creators', cta: 'Review', href: '/proposals' },
    content: { icon: PlayCircle, title: '6 to approve', line: 'Summer Launch 2026', cta: 'Review content', href: '/campaigns' },
    report: { icon: BarChart3, title: 'Your results are in', line: 'National Day 2026', cta: 'See results', href: '/campaigns',
              stats: [{ value: '2.4M', label: 'reach' }, { value: '38', label: 'posts' }, { value: '12', label: 'creators' }] },
    live: { icon: Megaphone, title: 'Summer Launch 2026 is live', line: 'Results update as creators post.', cta: 'Open campaign',
            href: '/campaigns', stats: [{ value: '12', label: 'creators' }, { value: '21', label: 'posts so far' }, { value: '860K', label: 'reach' }] },
    quiet: { icon: Sparkles, title: "You're all caught up", line: 'Post a brief and UAE creators send you their quotes.', cta: 'Post a brief', href: '/inflink/new', soon: 'Discover, coming soon' },
  }
  /* No credits for anything they have off: the main card sells credits instead of saying all caught up. */
  const bal = intel.ov?.credits.balance
  const offMods = (intel.ov?.modules || []).filter((m) => m.status === 'off')
  const cheapest = Math.min(...offMods.map((m) => m.monthly_credits || m.unit_credits || 999), 999)
  const store = !viewer && (scene === 'store' || (!scene && bal != null && offMods.length > 0 && bal < cheapest && (!real || real[0] === QUIET)))
  const heroes: Hero[] | null = scene === 'store' ? [QUIET] : scene === 'multi' ? [SAMPLE.quote, SAMPLE.content, SAMPLE.mentions]
    : scene === 'intel' ? [SAMPLE.mentions, SAMPLE.plan, SAMPLE.insight]
    : scene ? [SAMPLE[scene as Exclude<Scene, 'multi' | 'intel' | 'store'>]] : real
  const firstRun = !viewer && !scene && isFirstRun(intel)
  const quietOnly = !!heroes && heroes.length === 1 && !!heroes[0].soon

  const liveRfps = (rfps ?? []).filter(r => r.status === 'live')
  const rfpQuotes = liveRfps.reduce((s, r) => s + (r.quotes_count || 0), 0)

  return (
    <div className="flex min-h-[calc(100dvh-5rem)] w-full flex-col gap-4 p-4 sm:p-5">
      <ShellHeader
        lead={`${greetingWord()},`}
        accent={company || (firstRun ? 'welcome' : 'welcome back')}
        right={tier && !viewer ? (
          <span className="inline-flex h-9 items-center gap-1.5 rounded-full border bg-card px-3.5 text-[13px] font-medium">
            <Crown className="size-3.5" strokeWidth={1.75} />{tier}
          </span>
        ) : null}
      />

      {!viewer && <PoolStrip pool={pool} />}

      <section aria-label="Right now"
        className={cn('grid flex-1 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4',
                      !firstRun && !viewer && 'lg:h-[calc(100dvh-10.5rem)] lg:min-h-[560px] lg:grid-rows-[1fr_1fr_.72fr]')}>
        {/* The cloud: what is waiting, one to three cards, in the top-left 2x2. */}
        {firstRun ? null : (
          <div className="flex min-h-[300px] flex-col gap-3 md:col-span-2 lg:row-span-2 lg:min-h-0">
            {!heroes ? <div className="flex-1 animate-pulse rounded-[24px] bg-muted/60" /> : <>
              {store ? <CreditsHero i={intel} className="min-h-0 flex-1" /> : <HeroCard hero={heroes[0]} size="md" className="min-h-0 flex-1" />}
              {!store && heroes.length > 1 && (
                <div className={cn('grid gap-3', heroes.length > 2 && 'sm:grid-cols-2')}>
                  {heroes.slice(1).map((h, n) => <AlsoCard key={n} hero={h} />)}
                </div>
              )}
            </>}
          </div>
        )}

        {!viewer && (
          <IntelBento i={intel} facts={firstRun ? null : (
            <Numbers className="lg:col-start-3 lg:row-start-1" rows={[
              { href: '/proposals', icon: FileText, label: 'Waiting on you', value: !loaded.proposals ? null : pending ?? 0 },
              { href: '/campaigns', icon: Megaphone, label: 'Live campaigns', value: campaignsLoading && !content ? null : live ?? 0 },
              { href: '/content-review', icon: PlayCircle, label: 'To approve', value: !loaded.content && reviewCount == null ? null : awaiting ?? 0 },
              { href: '/creators', icon: Users, label: 'Unlocked', value: profilesLoading ? null : profilesError || unlockedProfilesCount == null ? 'failed' : unlockedProfilesCount, onRetry: refetchProfiles },
              { href: liveRfps.length ? '/inflink' : '/inflink/new', icon: Send, label: liveRfps.length ? 'RFP quotes' : 'Post an RFP', value: liveRfps.length ? rfpQuotes : '+' },
            ]} />
          )} />
        )}
      </section>
    </div>
  )
}

function PoolStrip({ pool }: { pool: { available: number; funded: number } | null }) {
  if (!pool || pool.funded <= 0) return null
  const pct = (pool.available / pool.funded) * 100
  if (pct >= 20) return null
  const empty = pool.available <= 0
  const money = `⃃${Math.round(pool.available).toLocaleString()}`
  const title = empty ? 'Your cashback pool is empty' : pct < 5 ? `Cashback pool critically low, ${money} left` : `Cashback pool running low, ${money} left`
  return (
    <Link href="/cashback-pool/topup"
          className={cn('flex flex-wrap items-center gap-3 rounded-[20px] border p-4 pr-5 transition-colors',
                        pct < 5 ? 'border-destructive/40 bg-destructive/5' : 'bg-card hover:border-foreground/30')}>
      <span className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-full', pct < 5 ? 'bg-destructive/10 text-destructive' : 'bg-muted')}>
        {pct < 5 ? <AlertTriangle className="size-5" strokeWidth={1.75} /> : <Wallet className="size-5" strokeWidth={1.75} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{title}</span>
        {pct < 5 && <span className="text-[13px] text-muted-foreground">Campaigns cannot pay cashback until it is topped up.</span>}
      </span>
      <span className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background">
        Top up<ArrowRight className="size-4" strokeWidth={2} />
      </span>
    </Link>
  )
}

/** Secondary waiting items: one quiet row each, never a second hero. */
function AlsoCard({ hero }: { hero: Hero }) {
  return (
    <Link href={hero.href} onMouseMove={spot} className={cn(HOVER_TILE, 'group flex items-center gap-3 overflow-hidden p-3 pr-4')}>
      <span className={cn('relative inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-transform duration-500 group-hover:-rotate-12', LIME)}>
        <hero.icon className="size-[18px]" strokeWidth={1.75} />
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-[#e5484d] ring-2 ring-card" aria-label="new" />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block truncate text-[14px] font-semibold">{hero.title}</span>
        <span className="block truncate text-[12px] text-muted-foreground">{hero.line}</span>
      </span>
      <span className="relative inline-flex h-8 items-center gap-1 rounded-full bg-foreground px-3 text-[12px] font-medium text-background transition-[padding] duration-300 group-hover:pr-2.5">
        {hero.cta}<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
      </span>
    </Link>
  )
}

function HeroCard({ hero, size, className }: { hero: Hero; size: 'lg' | 'md' | 'sm'; className?: string }) {
  const sm = size === 'sm'
  return (
    <Tile className={cn('relative items-center justify-center overflow-hidden border-0 bg-card p-0 shadow-[0_1px_0_rgba(0,0,0,0.03)]',
                        sm ? 'min-h-[200px]' : 'min-h-[300px]', className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className={cn('absolute -left-24 -top-28 rounded-full bg-[oklch(0.9354_0.2254_121.5)]/35 blur-3xl', sm ? 'size-[16rem]' : 'size-[28rem]')} />
        <span className={cn('absolute -bottom-32 right-[-6rem] rounded-full bg-primary/25 blur-3xl', sm ? 'size-[18rem]' : 'size-[30rem]')} />
        <span className="absolute left-1/2 top-1/2 size-[18rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-background/70 blur-2xl" />
      </div>
      <div className={cn('relative flex flex-col items-center px-6 text-center', sm ? 'gap-3 py-5' : 'gap-6 py-8')}>
        {hero.cover && !sm ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hero.cover} alt="" className="h-28 w-48 rounded-[22px] object-cover shadow-[0_18px_50px_-24px_rgba(0,0,0,0.45)] ring-4 ring-card" />
        ) : (
          <span className={cn('relative inline-flex items-center justify-center rounded-full bg-card shadow-[0_18px_50px_-24px_rgba(0,0,0,0.35)] ring-1 ring-border', sm ? 'size-14' : 'size-24')}>
            <span className={cn('inline-flex items-center justify-center rounded-full', LIME, sm ? 'size-10' : 'size-16')}>
              <hero.icon className={sm ? 'size-5' : 'size-7'} strokeWidth={1.6} />
            </span>
            {!sm && (
              <span className="absolute -right-1 -top-1 inline-flex size-8 items-center justify-center rounded-full bg-card text-foreground shadow-sm ring-1 ring-border">
                <Sparkles className="size-3.5" strokeWidth={2} />
              </span>
            )}
          </span>
        )}
        <div className="flex flex-col items-center gap-1.5">
          <h2 className={cn('m-0 font-medium leading-none tracking-[-0.03em]', sm ? 'text-[22px]' : size === 'md' ? 'text-[28px]' : 'text-[30px] sm:text-[36px]')}>{hero.title}</h2>
          <p className="m-0 max-w-md text-sm text-muted-foreground">{hero.line}</p>
        </div>
        {hero.stats && !sm && (
          <div className="flex items-center gap-8">
            {hero.stats.filter(st => st.value && st.value !== DASH).map(st => (
              <div key={st.label} className="flex flex-col items-center">
                <span className="text-[26px] font-medium leading-none tracking-[-0.03em] tabular-nums">{st.value}</span>
                <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{st.label}</span>
              </div>
            ))}
          </div>
        )}
        <Link href={hero.href}
              className={cn('inline-flex items-center gap-2 rounded-full bg-foreground font-medium text-background shadow-[0_14px_30px_-16px_rgba(0,0,0,0.5)] transition-opacity hover:opacity-90',
                            sm ? 'h-10 px-5 text-[13px]' : 'h-12 px-6 text-sm')}>
          {hero.cta}<ArrowRight className="size-4" strokeWidth={2} />
        </Link>
        {hero.soon && (
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-card/70 px-3 py-1 text-[12px] text-muted-foreground">
            <Search className="size-3" strokeWidth={2} />{hero.soon}
          </span>
        )}
      </div>
    </Tile>
  )
}

const TONE: Record<'lime' | 'mist' | 'paper' | 'forest', { tile: string; disc: string; label: string }> = {
  lime: { tile: cn(LIME, 'border-0'), disc: 'bg-[oklch(0.2_0.03_140)]/10', label: 'opacity-70' },
  mist: { tile: 'border-0 bg-primary/20 text-foreground', disc: 'bg-card/70', label: 'text-foreground/70' },
  paper: { tile: 'bg-card', disc: 'bg-muted', label: 'text-muted-foreground' },
  forest: { tile: cn(FOREST, 'border-0'), disc: 'bg-white/10', label: 'opacity-70' },
}

/** The home numbers in one card: five doors, each a figure and a word. */
function Numbers({ rows, className }: { rows: { href: string; icon: typeof Users; label: string; value: number | string | null; onRetry?: () => void }[]; className?: string }) {
  return (
    <div onMouseMove={spot} className={cn(HOVER_TILE, 'flex flex-col justify-center gap-0.5 p-2', className)}>
      {rows.map((r) => (
        <Link key={r.label} href={r.href} className="group relative flex items-center gap-3 rounded-[14px] px-3 py-1.5 transition-[background-color,padding] duration-300 hover:bg-muted/70 hover:pl-4">
          <r.icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          <span className="flex-1 truncate text-[13px] text-muted-foreground group-hover:text-foreground">{r.label}</span>
          {r.value == null ? <span className="h-5 w-8 animate-pulse rounded-md bg-muted" />
            : r.value === 'failed' ? <button type="button" onClick={(e) => { e.preventDefault(); r.onRetry?.() }} className="text-[12px] font-semibold underline">Retry</button>
            : <span className="text-[20px] font-medium leading-none tracking-[-0.03em] tabular-nums">{r.value}</span>}
        </Link>
      ))}
    </div>
  )
}

/** A home number. null while loading; 'failed' when it could not be read: a retry, never a dash. */
function Fact({ href, icon: Icon, value, label, tone, onRetry }: {
  href: string; icon: typeof Users; value: string | null; label: string; tone: keyof typeof TONE; onRetry?: () => void
}) {
  const t = TONE[tone]
  return (
    <Link href={href} className="group rounded-[20px] outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Tile as="div" className={cn('h-full min-h-[150px] justify-between gap-5 p-6 transition-[transform,box-shadow,border-color] duration-300 group-hover:-translate-y-1 group-hover:border-foreground/20 group-hover:shadow-[0_22px_50px_-28px_rgba(0,0,0,0.35)]', t.tile)}>
        <div className="flex items-center justify-between">
          <span className={cn('inline-flex size-11 items-center justify-center rounded-full', t.disc)}>
            <Icon className="size-5" strokeWidth={1.75} />
          </span>
          <ArrowRight className="size-4 opacity-0 transition-opacity group-hover:opacity-60" strokeWidth={2} />
        </div>
        <div className="flex flex-col gap-1">
          {value == null
            ? <span className="h-[52px] w-16 animate-pulse rounded-xl bg-current/10" />
            : value === 'failed'
              ? <span className="flex min-h-[52px] items-end gap-2 text-[14px] font-semibold">Could not load
                  {onRetry && <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRetry() }} className="rounded-full border border-current/30 px-3 py-1 text-[13px] hover:bg-current/10">Try again</button>}</span>
              : <span className="text-[52px] font-medium leading-none tracking-[-0.04em] tabular-nums sm:text-[56px]">{value}</span>}
          <span className={cn('text-[12px] font-semibold uppercase tracking-[0.1em]', t.label)}>{label}</span>
        </div>
      </Tile>
    </Link>
  )
}
