'use client'

/**
 * The brand sidebar's Intelligence group and its two footer entries, drawn with the same
 * NavMain items, icons and count bubbles as every other group (founder, 11 Dec 2026: the
 * group must look like the existing groups, not a new design).
 */
import * as React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AtSign, BarChart3, CalendarDays, Coins, FileText, Send, Target, UserSearch } from 'lucide-react'
import { NavMain } from '@/components/nav-main'
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar'
import { PLANS_URL } from '@/hooks/useNeedsPlan'
import { cn } from '@/lib/utils'
import { ssApi } from '@/services/ssApi'
import { brandReviewApi } from '@/services/brandReviewApi'
import { useViewOnly } from '@/lib/viewOnly'
import { MODULES } from './catalogue'
import { useOverview } from './ui'

const ICON = { account: BarChart3, mentions: AtSign, competitors: Target, planner: CalendarDays, match: UserSearch, briefs: FileText } as const

export function SsSidebarGroup() {
  const ov = useOverview()
  /* Briefs live once, under Management (one place per entity): not repeated here. */
  const items = MODULES.filter((info) => info.key !== 'briefs').map((info) => ({
    title: info.short, url: info.href, icon: ICON[info.key],
    badge: ov.data?.modules.find((m) => m.key === info.key)?.badge || undefined,
  }))
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Intelligence</SidebarGroupLabel>
      <SidebarGroupContent>
        <NavMain items={items} />
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

/** Footer: credits (a door to top-ups) and the brief to our team, as two plain menu items. */
export function SsSidebarFooter() {
  const ov = useOverview()
  const router = useRouter()
  const path = usePathname() || ''
  const { view_only } = useViewOnly()
  const [opening, setOpening] = React.useState(false)
  const balance = ov.data?.credits.balance
  // The header keeps its own copy for a few minutes; tell it when a purchase or a charge moved the number.
  React.useEffect(() => {
    const shown = sessionStorage.getItem('credits_balance')
    if (balance != null && shown != null && Number(shown) !== balance) window.dispatchEvent(new Event('credit-balance-changed'))
  }, [balance])
  const low = !!ov.data && ov.data.credits.balance < ov.data.credits.next_charge
  const item = 'rounded-xl transition-colors duration-150'
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton asChild tooltip="Credits" className={cn(item, path === '/billing' && 'bg-sidebar-accent')}>
          <Link href={ov.data?.needs_plan ? PLANS_URL : '/billing?tab=overview#topup'}>
            <Coins className="size-4" />
            <span>Credits</span>
            <span className={cn('ml-auto text-[12px] tabular-nums', low ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
              {balance == null ? '–' : ov.data?.needs_plan && !balance ? 'Choose a plan' : low ? `${balance.toLocaleString('en')} · Top up` : balance.toLocaleString('en')}
            </span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
      {!view_only && (
        <SidebarMenuItem>
          <SidebarMenuButton tooltip="Submit a brief to our team" className={item} disabled={opening}
            onClick={async () => {
              setOpening(true)
              ssApi.upsell('sidebar_brief', { from: 'sidebar' }).catch(() => { /* the lead is best effort; the form still opens */ })
              try { const { token } = await brandReviewApi.newBrief(); router.push(`/my-briefs/${token}`) } catch { router.push('/my-briefs') } finally { setOpening(false) }
            }}>
            <Send className="size-4" />
            <span>{opening ? 'Opening the brief' : 'Submit a brief to our team'}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )}
    </SidebarMenu>
  )
}
