'use client'
/* LOCAL ONLY preview harness. Delete before every commit. */
import { SubscriptionsPage } from '@/components/ss/billing/SubscriptionsPage'
import { BillingHub, SAMPLE_INVOICES } from '@/components/ss/billing/BillingHub'
import * as React from 'react'
import { Toast } from '@/components/ss/mf'
import { useTheme } from 'next-themes'
import { SsPage } from '@/components/ss/ui'
import { BrandHome } from '@/components/brand/BrandHome'
import { AccountModule } from '@/components/ss/modules/AccountModule'
import { MentionsModule } from '@/components/ss/modules/MentionsModule'
import { CompetitorsModule } from '@/components/ss/modules/CompetitorsModule'
import { MatchModule } from '@/components/ss/modules/MatchModule'
import { BriefsModule } from '@/components/ss/modules/BriefsModule'
import { PlannerModule } from '@/components/ss/modules/PlannerModule'
import { PlannerNew } from '@/components/ss/modules/planner/PlannerNew'
import { PlanReport } from '@/components/ss/modules/planner/PlanReport'
import { CalendarNew } from '@/components/ss/modules/planner/calendar/CalendarNew'
import { CalendarHome, CalendarEmpty } from '@/components/ss/modules/planner/calendar/CalendarHome'
import { PostDeep } from '@/components/ss/modules/account/PostDeep'
import { RequestsList, RequestDetail } from '@/components/ss/selection/Requests'
import { CompetitorDeep } from '@/components/ss/modules/competitors/CompetitorDeep'
import { CreatorDeep } from '@/components/ss/modules/match/CreatorDeep'
import { MentionDeep } from '@/components/ss/modules/mentions/MentionDeep'
import { BriefDeep } from '@/components/ss/modules/briefs/BriefDeep'

const MODS = ['account', 'mentions', 'competitors', 'planner', 'match', 'briefs']

export default function Preview() {
  const { setTheme } = useTheme()
  const [ok, setOk] = React.useState(false)
  const q = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search)
  const view = q.get('view') || 'home'
  React.useEffect(() => {
    localStorage.setItem('ss-fixtures', '1')
    setTheme(q.get('theme') === 'dark' ? 'dark' : 'light')
    const intro = q.get('intro')
    if (intro !== 'keep') for (const m of MODS) {
      if (intro === '0') localStorage.setItem('ss-intro-seen:' + m, '1'); else localStorage.removeItem('ss-intro-seen:' + m)
    }
    setOk(true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (!ok) return null
  const body = view === 'home' ? <BrandHome />
    : view === 'billing' ? <BillingHub managed={q.get('acct') === 'managed'} invoices={SAMPLE_INVOICES(q.get('acct') === 'managed')} />
    : view === 'plans' ? <SubscriptionsPage managed={q.get('acct') === 'managed'} backHref={`/ss-preview?view=billing${q.get('acct') ? '&acct=' + q.get('acct') : ''}`} />
    : view === 'plannernew' ? <SsPage><PlannerNew /></SsPage>
    : view === 'calendar' ? <SsPage>{q.get('state') === 'empty' ? <CalendarEmpty /> : <CalendarHome fallback={<CalendarEmpty />} />}</SsPage>
    : view === 'calendarnew' ? <SsPage><CalendarNew review={q.get('step') || undefined} /></SsPage>
    : view === 'planreport' ? <SsPage><PlanReport planId="plan-1" /></SsPage>
    : view === 'brief' ? <SsPage><BriefDeep id={q.get('id') || 'b3'} /></SsPage>
    : view === 'mention' ? <SsPage><MentionDeep id={q.get('id') || 'mn0'} /></SsPage>
    : view === 'creator' ? <SsPage><CreatorDeep handle={q.get('h') || 'cheeseful.layla'} /></SsPage>
    : view === 'comp' ? <SsPage><CompetitorDeep handle={q.get('h') || 'dominos.uae.demo'} /></SsPage>
    : view === 'requests' ? <SsPage><RequestsList /></SsPage>
    : view === 'request' ? <SsPage><RequestDetail id={q.get('id') || 'pr-3'} /></SsPage>
    : view === 'post' ? <SsPage><PostDeep shortcode={q.get('sc') || 'x'} /></SsPage>
    : <SsPage>{{ account: <AccountModule />, mentions: <MentionsModule />, competitors: <CompetitorsModule />, planner: <PlannerModule />,
        match: <MatchModule />, briefs: <BriefsModule /> }[view]}</SsPage>
  return <div className="min-h-dvh bg-background">{body}{view === 'billing' || view === 'plans' ? <Toast /> : null}</div>
}
