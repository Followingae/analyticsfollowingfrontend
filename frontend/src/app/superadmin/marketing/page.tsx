'use client'

/** Marketing: who hears from us, what they get, and what it sold. Superadmin only; the server refuses everyone else. */

import * as React from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AuthGuard } from '@/components/AuthGuard'
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout'
import { Button } from '@/components/ui/button'
import { PageHead } from '@/components/console/primitives'
import { useAdminAccess } from '@/hooks/useAdminAccess'
import { cn } from '@/lib/utils'
import type { Go, Tab } from '@/components/marketing-desk/kit'
import { Today } from '@/components/marketing-desk/Today'
import { Upcoming } from '@/components/marketing-desk/Upcoming'
import { People } from '@/components/marketing-desk/People'
import { Studio } from '@/components/marketing-desk/Studio'
import { Offers } from '@/components/marketing-desk/Offers'
import { BrandEmail } from '@/components/marketing-desk/BrandEmail'
import { Funnels } from '@/components/marketing-desk/Funnels'
import { Results } from '@/components/marketing-desk/Results'

const TABS: [Tab, string][] = [['today', 'Today'], ['upcoming', 'Upcoming'], ['people', 'People'], ['email', 'New email'], ['offers', 'Offers'], ['brand', 'Email for a brand'], ['funnels', 'Funnels'], ['results', 'Results']]

export default function MarketingPage() {
  return <AuthGuard requireAuth><SuperadminLayout><React.Suspense fallback={null}><Marketing /></React.Suspense></SuperadminLayout></AuthGuard>
}

function Marketing() {
  const router = useRouter()
  const q = useSearchParams()
  const { isSuperAdmin, loading } = useAdminAccess()
  const tab = (TABS.some(([k]) => k === q.get('tab')) ? q.get('tab') : 'today') as Tab
  const email = q.get('email') || undefined
  const offer = q.get('offer') || undefined
  const go: Go = (t, extra) => {
    const p = new URLSearchParams({ tab: t, ...(extra?.email ? { email: extra.email } : {}), ...(extra?.offer ? { offer: extra.offer } : {}) })
    router.push(`/work/marketing?${p}`, { scroll: false })
  }
  const keys = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    const next = TABS[(TABS.findIndex(([k]) => k === tab) + step + TABS.length) % TABS.length][0]
    go(next); document.getElementById(`mk-${next}`)?.focus()
  }
  if (loading) return null
  if (!isSuperAdmin) return <div className="p-ds-4 text-sm text-muted-foreground">Only a superadmin can open Marketing.</div>
  return (
    <div className="mx-auto w-full max-w-6xl space-y-ds-4 p-ds-3 md:p-ds-4">
      <PageHead title="Marketing" sub="Choose who hears from us, approve what they get, and see what it sells." action={tab !== 'email' && <Button onClick={() => go('email')}>New email</Button>} />
      <div role="tablist" aria-label="Marketing" onKeyDown={keys} className="-mx-ds-3 flex gap-1 overflow-x-auto border-b px-ds-3 md:mx-0 md:px-0">
        {TABS.map(([k, l]) => <button key={k} id={`mk-${k}`} type="button" role="tab" aria-selected={tab === k} aria-controls="mk-panel" tabIndex={tab === k ? 0 : -1} onClick={() => go(k)}
          className={cn('-mb-px h-11 whitespace-nowrap border-b-2 px-3.5 text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring', tab === k ? 'border-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>{l}</button>)}
      </div>
      <div id="mk-panel" role="tabpanel" aria-labelledby={`mk-${tab}`} className="pt-ds-2">
        {tab === 'today' && <Today go={go} />}
        {tab === 'upcoming' && <Upcoming go={go} openId={email} />}
        {tab === 'people' && <People />}
        {tab === 'email' && <Studio key={email || offer || 'new'} go={go} emailId={email} offerCode={offer} />}
        {tab === 'offers' && <Offers go={go} />}
        {tab === 'brand' && <BrandEmail />}
        {tab === 'funnels' && <Funnels go={go} />}
        {tab === 'results' && <Results />}
      </div>
    </div>
  )
}
