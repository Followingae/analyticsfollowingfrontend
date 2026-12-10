'use client'

/**
 * The self-serve part of the brand home: first-run checklist, the Account Intelligence
 * headline cards, module tiles with status and next action, recent mentions, the next five
 * planned posts, and ONE upsell card chosen by moment.
 */
import * as React from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { ssApi, compactNum, type SsOverview } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { MODULES, TONE } from './catalogue'
import { RidgeCard } from './mf'
import { Avatar, Icon, SectionTitle, TypeBadge, UpsellCard, ssFont, useOverview, type UpsellProps } from './ui'
import './ss.css'

export function SsHome() {
  const ov = useOverview()
  if (ov.isLoading) return <div className="grid gap-3 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-32 rounded-[24px]" />)}</div>
  // The modules' own pages show their errors; the home stays calm.
  if (ov.isError || !ov.data) return null
  return <div className={cn('ss grid gap-8 rounded-[28px]', ssFont.variable)}><Body ov={ov.data} /></div>
}

function Body({ ov }: { ov: SsOverview }) {
  const on = (k: string) => ov.modules.find((m) => m.key === k)?.status === 'on'
  const ready = ov.checklist.first_report
  const report = useQuery({ queryKey: ['ss', 'account', 'report'], queryFn: ssApi.account.report, enabled: ready && on('account') })
  const mentions = useQuery({ queryKey: ['ss', 'mentions'], queryFn: ssApi.mentions.list, enabled: on('mentions') })
  const plan = useQuery({ queryKey: ['ss', 'planner', 'items'], queryFn: () => ssApi.planner.items(), enabled: on('planner') })

  const today = new Date().toISOString().slice(0, 10)
  const next = (plan.data?.items || []).filter((p) => p.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5)
  const steps = [
    { done: ov.checklist.instagram_connected, title: 'Connect Instagram', line: 'Read-only, 30 seconds', href: '/intelligence' },
    { done: ov.checklist.first_report, title: 'Your first report', line: 'Free: what lifts your reach', href: '/intelligence' },
    { done: ov.checklist.module_tried, title: 'Try a module', line: 'Rivals, a plan, or creators', href: '/match' },
  ]
  const allDone = steps.every((s) => s.done)

  return (
    <>
      {!allDone && (
        <section aria-label="Getting started" className="stage grid gap-4 p-4 sm:p-6">
          <SectionTitle title="Get set up" sub={`${steps.filter((s) => s.done).length} of 3 done`} />
          <ol className="grid gap-3 md:grid-cols-3">
            {steps.map((s, i) => {
              const current = !s.done && steps.slice(0, i).every((x) => x.done)
              return (
                <li key={s.title}>
                  <Link href={s.href} className={cn('flex h-full items-center gap-4 rounded-[22px] p-4 transition-shadow',
                    s.done ? 'bg-white' : current ? 'bg-[var(--lime)]' : 'bg-white hover:shadow-[0_0_0_1.5px_#0d0f12]')}>
                    <span className={cn('grid size-10 flex-none place-items-center rounded-full text-[14px] font-bold', s.done ? 'bg-[var(--ink)] text-white' : 'bg-white')}>
                      {s.done ? <Icon name="check" className="!size-4" /> : i + 1}
                    </span>
                    <span className="min-w-0">
                      <b className={cn('disp block text-[17px] font-bold', s.done && 'text-[var(--mute)] line-through decoration-1')}>{s.title}</b>
                      <span className="text-[13px] text-[var(--ink2)]">{s.line}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {report.data && report.data.headline_insights.length > 0 && (
        <section aria-label="Your account">
          <SectionTitle title="What lifts your reach" right={<Link href="/intelligence" className="btn">Full report<Icon name="right" className="!size-4" /></Link>} />
          <div className="grid gap-3 md:grid-cols-3">
            {report.data.headline_insights.slice(0, 3).map((h, i) => (
              <RidgeCard key={h.label} lime={i === 0} className="h-[140px]"><div className="rc"><b>{h.value}</b><span>{h.label}</span></div></RidgeCard>
            ))}
          </div>
        </section>
      )}

      <section aria-label="Modules">
        <SectionTitle title="Intelligence" sub={`${ov.credits.balance.toLocaleString('en')} credits left`} />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {MODULES.map((info) => {
            const m = ov.modules.find((x) => x.key === info.key)
            const st = m?.status || 'off'
            const action = st === 'off' ? 'Turn on' : st === 'paused' ? 'Top up to resume' : ({
              account: ready ? 'Open the report' : 'Connect Instagram', mentions: m?.badge ? `${m.badge} new` : 'See mentions',
              competitors: 'See your rivals', planner: next.length ? 'Open the plan' : 'Draft a plan', match: 'Find creators', briefs: 'Draft a brief',
            } as Record<string, string>)[info.key]
            return (
              <Link key={info.key} href={st === 'paused' ? '/billing?tab=overview#topup' : info.href}
                className="card group flex items-center gap-4 p-4 transition-shadow hover:shadow-[0_0_0_1.5px_#0d0f12]">
                <span className={cn('grid size-12 flex-none place-items-center rounded-2xl', st === 'on' ? 'bg-[var(--lime)]' : 'bg-[var(--stage)]')}><Icon name={info.icon} /></span>
                <span className="min-w-0 flex-1">
                  <b className="disp block truncate text-[17px] font-bold">{info.title}</b>
                  <span className="text-[13px] text-[var(--mute)]">{st === 'on' ? 'On' : st === 'paused' ? 'Paused' : 'Off'} · {action}</span>
                </span>
                <Icon name="right" className="text-[var(--mute)] transition-transform group-hover:translate-x-0.5" />
              </Link>
            )
          })}
        </div>
      </section>

      {(next.length > 0 || (mentions.data?.items.length ?? 0) > 0) && (
        <section className="grid gap-4 lg:grid-cols-2">
          {next.length > 0 && (
            <div className="card p-5">
              <SectionTitle title="Next planned posts" right={<Link href="/planner" className="btn">Planner</Link>} />
              <ul className="grid gap-2">
                {next.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-2xl p-2.5" style={{ background: TONE[p.type][1] }}>
                    <span className="grid size-9 flex-none place-items-center rounded-xl bg-white" style={{ color: TONE[p.type][0] }}><Icon name={p.type} className="!size-[18px]" /></span>
                    <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{p.title}</span>
                    <span className="whitespace-nowrap text-[12px] font-semibold text-[var(--ink2)]">{new Date(`${p.date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {mentions.data && mentions.data.items.length > 0 && (
            <div className="card p-5">
              <SectionTitle title="Recent mentions" sub={`${mentions.data.summary.count_month} this month, unpaid`} right={<Link href="/mentions" className="btn">All mentions</Link>} />
              <ul className="grid gap-2">
                {mentions.data.items.slice(0, 4).map((m) => (
                  <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-[var(--stage)] p-2.5">
                    <Avatar src={m.avatar} name={m.username} size={36} />
                    <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">@{m.username}<span className="ml-1 font-normal text-[var(--mute)]">{compactNum(m.followers)}</span></span>
                    <TypeBadge type={m.type === 'reel' ? 'Reel' : m.type === 'story' ? 'Story' : 'Post'} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-2"><UpsellCard {...pickUpsell(ov, mentions.data?.summary.count_month ?? 0, next.length)} /></section>
    </>
  )
}

/** One card, chosen by the moment the brand is in. */
function pickUpsell(ov: SsOverview, mentionCount: number, planned: number): UpsellProps {
  if (ov.credits.balance < ov.credits.next_charge || ov.credits.balance < 50) {
    return { moment: 'credits', eyebrow: 'Credits running low', icon: 'coins', title: 'Spending this much? Managed costs less per post.', line: 'One call, one quote.', cta: 'Talk to us', doneLabel: 'Call requested' }
  }
  if (mentionCount > 0) {
    return { moment: 'mentions', eyebrow: 'Free mentions', icon: 'heart', title: `${mentionCount} creators already love you. Pay them to post again?`, line: 'We handle the deals and the content.', cta: 'Invite them', doneLabel: 'Invites sent' }
  }
  if (planned > 0) {
    return { moment: 'planner', eyebrow: 'Planner', icon: 'cal', title: 'Have Following produce your planned posts', line: 'Creators, shoots and posting, from the plan.', cta: 'Send us the plan', doneLabel: 'Plan sent' }
  }
  return { moment: 'sidebar_brief', eyebrow: 'Bigger campaign?', icon: 'doc', title: 'Submit a brief to our team', line: 'The same brief form as our website. We reply with a proposal.', cta: 'Open the brief', doneLabel: 'Opening', href: '/my-briefs?new=1' }
}
