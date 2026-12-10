'use client'

/**
 * The brand sidebar's Intelligence group (six modules, each with its status) and the
 * footer pieces: the credits meter with Top up, and "Submit a brief to our team".
 */
import * as React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'
import { ssApi, type SsModule } from '@/services/ssApi'
import { brandReviewApi } from '@/services/brandReviewApi'
import { MODULES } from './catalogue'
import { Icon, useOverview } from './ui'
import { ActionButton } from './mf'

function StatusTag({ m }: { m?: SsModule }) {
  if (!m) return null
  if (m.status === 'paused') return <span className="ml-auto rounded-full bg-[#f3fad6] px-1.5 py-0.5 text-[10px] font-bold text-[#3a3f47]">Paused</span>
  if (m.status === 'off') return <span className="ml-auto text-[11px] font-semibold text-muted-foreground">Off</span>
  if (m.badge) return <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-[#d7f25c] px-1.5 text-[11px] font-bold text-[#0d0f12]">{m.badge}</span>
  return null
}

export function SsSidebarGroup() {
  const ov = useOverview()
  const path = usePathname() || ''
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Intelligence</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {MODULES.map((info) => {
            const m = ov.data?.modules.find((x) => x.key === info.key)
            return (
              <SidebarMenuItem key={info.key}>
                <SidebarMenuButton asChild tooltip={info.title} isActive={path === info.href || path.startsWith(`${info.href}/`)}>
                  <Link href={info.href} className="ss-nav">
                    <Icon name={info.icon} className="!size-4 [stroke-width:1.8]" style={{ fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' }} />
                    <span>{info.short}</span>
                    <StatusTag m={m} />
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

export function SsSidebarFooter() {
  const ov = useOverview()
  const router = useRouter()
  if (!ov.data) return null
  const { balance, next_charge } = ov.data.credits
  const month = Math.max(ov.data.plan.credits_month || 0, balance, 1)
  const pct = Math.max(0, Math.min(100, (balance / month) * 100))
  const low = balance < next_charge
  return (
    <div className="grid gap-2 px-2 pb-1">
      <div className={cn('grid gap-2 rounded-2xl border bg-card p-3', low && 'border-[#b9d63a] bg-[#f3fad6]')}>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[12px] font-semibold text-muted-foreground">Credits</span>
          <span className="text-[15px] font-bold tabular-nums">{balance.toLocaleString('en')}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="meter" aria-valuemin={0} aria-valuemax={month} aria-valuenow={balance} aria-label="Credits left">
          <span className="block h-full rounded-full bg-[#0d0f12]" style={{ width: `${pct}%` }} />
        </div>
        {low && <span className="text-[11px] text-[#3a3f47]">Next monthly charge is {next_charge}. Top up to keep modules on.</span>}
        <ActionButton label="Top up" busyLabel="Opening" doneLabel="Opening" resetAfter={1} size={34} tone={low ? 'ink' : 'light'}
          onAction={() => router.push('/billing?tab=overview#topup')} />
      </div>
      <SidebarBriefCard />
    </div>
  )
}

/** Always in the sidebar: the same brief form as the website, inside the app. */
function SidebarBriefCard() {
  const router = useRouter()
  return (
    <div className="grid gap-2 rounded-2xl bg-[#f3fad6] p-3">
      <span className="flex items-center gap-2 text-[11px] font-semibold text-[#3a3f47]">
        <span className="grid size-6 place-items-center rounded-md bg-[#d7f25c] text-[#0d0f12]"><Icon name="doc" className="!size-3.5" style={{ fill: 'none', stroke: 'currentColor', strokeWidth: 1.8 }} /></span>Managed by Following
      </span>
      <b className="text-[14px] font-bold leading-tight text-[#0d0f12]">Submit a brief to our team</b>
      <ActionButton label="Open the brief" busyLabel="Opening" doneLabel="Opening" resetAfter={1} size={34}
        onAction={async () => {
          ssApi.upsell('sidebar_brief', { from: 'sidebar' }).catch(() => { /* the lead is best effort; the form still opens */ })
          try { const { token } = await brandReviewApi.newBrief(); router.push(`/my-briefs/${token}`) } catch { router.push('/my-briefs') }
        }} />
    </div>
  )
}
