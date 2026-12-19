"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { useEnhancedAuth } from "@/contexts/EnhancedAuthContext"
import { ConsoleNav, type ConsoleNavItem } from "@/components/console/ConsoleNav"
import { NavUser } from "@/components/nav-user"
import { Skeleton } from "@/components/ui/skeleton"
import { useAdminAccess } from "@/hooks/useAdminAccess"
import { API_CONFIG } from "@/config/api"
import { fetchWithAuth } from "@/utils/apiInterceptor"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  Shield,
  ShieldCheck,
  BarChart3,
  Users,
  Briefcase,
  LayoutDashboard,
  Store,
  Megaphone,
  Send,
  Link2,
  Radar,
  ClipboardCheck,
  Building2,
  Wrench,
  ListChecks,
  Users2,
  Hand,
  Inbox,
  Mail,
  Bell,
  MailCheck,
  MessageCircle,
  Wallet,
  Image as ImageIcon,
  Activity,
  BookOpen,
  Tag,
  Monitor,
  Smartphone,
  FileSignature,
  CalendarDays,
  Clapperboard,
  LineChart,
  Receipt,
} from "lucide-react"

type Child = { title: string; url: string; show?: boolean; badge?: string }
type Entry = {
  title: string
  url: string
  icon: typeof Users2
  show: boolean
  /** A key from /today/badges; "a+b" sums two. */
  badge?: string
  /** Screens that fold into this home and stay reachable from it. */
  children?: Child[]
}
type Group = { label?: string; entries: Entry[] }

export function SuperAdminSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user, isLoading } = useEnhancedAuth()
  const access = useAdminAccess()
  const { can, isSuperAdmin, staffRole, isFullAccessStaff, canSeeCost, canSeeMargin, loading: accessLoading } = access
  const pathname = usePathname() || ""

  // What is waiting behind each entry, keyed by the menu's own keys. Zeros never come back.
  const [badges, setBadges] = React.useState<Record<string, number>>({})
  React.useEffect(() => {
    let alive = true
    fetchWithAuth(`${API_CONFIG.BASE_URL}/api/v1/admin/today/badges`)
      .then(r => (r.ok ? r.json() : null))
      .then(j => { if (alive && j?.data) setBadges(j.data) })
      .catch(() => { /* the menu works without its numbers */ })
    return () => { alive = false }
  }, [pathname])

  const dynamicUser = React.useMemo(() => {
    if (!user) return null
    const name = user.first_name && user.last_name
      ? `${user.first_name} ${user.last_name}`
      : user.full_name || user.first_name || null
    return {
      name,
      email: user.email,
      avatar: user.profile_picture_url || null,
      avatar_config: user.avatar_config,
    }
  }, [user])

  // The sidebar of the platform update: six groups, one home per thing. A role changes
  // which rows are present, never their names or order. Retired screens redirect home.
  const leadership = isSuperAdmin || isFullAccessStaff
  const talentOnly = !isSuperAdmin && staffRole === "talent_manager"
  const accountOnly = !isSuperAdmin && staffRole === "account_manager"
  const m = (k: string) => can(k as Parameters<typeof can>[0])
  const any = (...ks: string[]) => ks.some(m)

  const GROUPS: Group[] = [
    { entries: [
      { title: "Today", url: "/work/today", icon: ListChecks, show: true },
      // Ungated: the page shows only the queues this role can act on.
      { title: "Decisions", url: "/work/inbox", icon: Inbox, show: true, badge: "decisions",
        children: [
          { title: "Open decisions", url: "/work/inbox" },
          { title: "Approvals", url: "/work/approvals", show: canSeeMargin },
        ] },
      { title: "Log", url: "/work/log", icon: Hand, show: true,
        children: [
          { title: "All entries", url: "/work/log" },
          { title: "Briefs", url: "/work/briefs", show: any("clients", "influencers") },
        ] },
      // The server refuses everyone but the superadmin.
      { title: "Inbox", url: "/work/desk", icon: Mail, show: isSuperAdmin },
      { title: "Calendar", url: "/work/calendar", icon: CalendarDays, show: true },
      { title: "Guide", url: "/work/guide", icon: BookOpen, show: true },
    ] },
    { label: "Sell", entries: [
      { title: "Sales", url: "/work/sales", icon: Briefcase, show: m("clients") },
      { title: "Outreach", url: "/work/outreach", icon: Send, show: m("clients") },
      // The server refuses everyone but the superadmin.
      { title: "Marketing", url: "/work/marketing", icon: Megaphone, show: isSuperAdmin },
      { title: "Clients", url: "/work/clients", icon: Building2, show: m("clients"),
        children: [
          { title: "Clients", url: "/work/clients" },
          { title: "Brands", url: "/work/brands" },
          { title: "Share links", url: "/work/share" },
        ] },
      { title: "Merchants", url: "/work/merchants", icon: Store, show: m("clients"),
        children: [
          { title: "Merchants", url: "/work/merchants" },
          { title: "Partner leads", url: "/work/partners" },
        ] },
      { title: "Proposals", url: "/work/proposals", icon: ClipboardCheck, show: m("proposals"), badge: "proposals" },
      { title: "Sent to clients", url: "/work/handovers", icon: MailCheck, show: m("clients") },
    ] },
    { label: "Creators", entries: [
      { title: "All creators", url: "/work/influencers", icon: Users2, show: m("influencers"),
        children: [
          { title: "All creators", url: "/work/influencers" },
          { title: "Analysed", url: "/work/influencers/analyzed" },
          { title: "Standing lists", url: "/work/lists" },
          { title: "On app", url: "/work/fa/members", show: m("fa") && canSeeMargin },
        ] },
      { title: "To price", url: "/work/influencers/review", icon: Tag, show: m("influencers"), badge: "needs-price" },
      // The sourcing rounds a founder or business development opens for a brand. Shown to
      // business development too: they open rounds from Sales and had no way to see them.
      { title: "Sourcing rounds", url: "/work/areas", icon: Users, show: any("influencers", "clients"), badge: "areas" },
      { title: "Coverage", url: "/work/coverage", icon: BarChart3, show: m("influencers") },
      { title: "ScoutOutreach", url: "/work/scout", icon: Radar, show: m("influencers") && (leadership || talentOnly) },
      { title: "Castings", url: "/work/castings", icon: Clapperboard, show: m("influencers") },
      { title: "Reliability", url: "/work/fa/reliability", icon: ShieldCheck, show: m("fa") && canSeeMargin },
    ] },
    { label: "Deliver", entries: [
      { title: "Pipeline", url: "/work/pipeline", icon: LayoutDashboard, show: any("campaigns", "influencers"), badge: "pipeline+chasing",
        children: [
          { title: "Pipeline", url: "/work/pipeline", badge: "pipeline" },
          { title: "Late", url: "/work/chasing", show: m("campaigns"), badge: "chasing" },
        ] },
      { title: "Campaigns", url: "/work/campaigns", icon: Megaphone, show: m("campaigns") },
      { title: "App campaigns", url: "/work/fa/campaigns", icon: Smartphone, show: m("fa") && !accountOnly },
      { title: "Content", url: "/work/fa/deliverables", icon: ImageIcon, show: m("fa") && !accountOnly },
      { title: "Enrolments", url: "/work/enrolments", icon: FileSignature, show: m("influencers") && canSeeCost, badge: "enrolments" },
      { title: "Reports", url: "/work/report-campaigns", icon: Activity, show: m("campaigns") },
      { title: "Affiliate links", url: "/work/affiliate-links", icon: Link2, show: m("campaigns") },
    ] },
    { label: "Finance", entries: [
      { title: "Business", url: "/work/business", icon: LineChart, show: canSeeMargin },
      { title: "Receivables", url: "/work/receivables", icon: Receipt, show: canSeeMargin },
      { title: "Creator payments", url: "/work/payables", icon: Wallet, show: m("influencers") && canSeeCost, badge: "payables",
        children: [
          { title: "By creator", url: "/work/payables" },
          { title: "Enrolment payments", url: "/work/enrolments/payments" },
          { title: "Payout runs", url: "/work/payouts", show: canSeeMargin },
          { title: "App withdrawals", url: "/work/fa/withdrawals", show: m("fa") && canSeeMargin },
          { title: "App balances", url: "/work/fa/wallets", show: m("fa") && canSeeMargin },
          { title: "Receipt claims", url: "/work/fa/receipt-claims", show: m("fa") && canSeeMargin },
        ] },
      { title: "Contracting", url: "/work/mor", icon: ShieldCheck, show: m("billing") && canSeeMargin },
      { title: "Rates", url: "/work/negotiations", icon: Tag, show: canSeeMargin },
      { title: "Client credits and plans", url: "/work/billing", icon: Wallet, show: m("billing") && (leadership || talentOnly) },
    ] },
    { label: "Company", entries: [
      { title: "Team", url: "/work/team", icon: Users, show: leadership || m("users"),
        children: [
          { title: "People", url: "/work/team", show: leadership },
          { title: "Targets", url: "/work/goals", show: leadership },
          { title: "Staff", url: "/work/staff", show: m("users") },
          { title: "Rules", url: "/work/approvals/gate", show: isSuperAdmin },
        ] },
      { title: "Messages", url: "/work/notifications", icon: MessageCircle, show: m("system"),
        children: [
          { title: "Sending", url: "/work/notifications" },
          { title: "WhatsApp", url: "/work/whatsapp" },
          { title: "Automations", url: "/work/automations", show: canSeeMargin },
        ] },
      { title: "Office screens", url: "/work/system/displays", icon: Monitor, show: leadership },
      { title: "Creator app", url: "/work/fa", icon: Bell, show: m("fa") && leadership,
        children: [
          { title: "Overview", url: "/work/fa" },
          { title: "App messages", url: "/work/fa/notifications" },
          { title: "Banners", url: "/work/fa/ad-banners" },
          { title: "Venues", url: "/work/fa/merchants" },
          { title: "Activity", url: "/work/fa/activity" },
        ] },
      { title: "System", url: "/work/system", icon: Wrench, show: m("system") || m("users"),
        children: [
          { title: "Limits and switches", url: "/work/system", show: m("system") },
          { title: "Workers", url: "/work/system/jobs", show: m("system") },
          { title: "Images", url: "/work/system/images", show: m("system") },
          { title: "All accounts", url: "/work/users", show: m("users") },
        ] },
    ] },
  ]

  const count = (key?: string) =>
    key ? key.split("+").reduce((n, k) => n + (badges[k] || 0), 0) || undefined : undefined

  // One child left: the row links to it. Two or more: a parent whose name opens its home.
  const toItem = (e: Entry): ConsoleNavItem => {
    const kids = (e.children ?? []).filter(c => c.show !== false)
    const base = { title: e.title, icon: e.icon, badge: count(e.badge) }
    if (kids.length === 0) return { ...base, url: e.url }
    if (kids.length === 1) return { ...base, url: kids[0].url }
    return {
      ...base,
      url: e.url,
      landing: kids.some(c => c.url === e.url) ? e.url : kids[0].url,
      items: kids.map(c => ({ title: c.title, url: c.url, badge: count(c.badge) })),
    }
  }

  // Until permissions arrive only the ungated top rows are drawn.
  const groups = (accessLoading ? GROUPS.slice(0, 1) : GROUPS)
    .map(g => ({ label: g.label, items: g.entries.filter(e => e.show).map(toItem) }))
    .filter(g => g.items.length > 0)

  // The single active item is the LONGEST nav url matching the path.
  const activeUrl = groups
    .flatMap(g => g.items.flatMap(i => [i.url, ...(i.items ?? []).map(s => s.url)]))
    .map(u => u.split("?")[0])
    .filter(u => pathname === u || pathname.startsWith(u + "/"))
    .sort((a, b) => b.length - a.length)[0]

  return (
    /* `icon`, not `offcanvas`: collapsing keeps a rail of glyphs, never no navigation. */
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/work/today" className="flex items-center">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Shield className="h-5 w-5" />
                </div>
                <div className="ml-2 flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
                  <span className="font-semibold">Following</span>
                  <span className="text-xs capitalize text-muted-foreground">
                    {staffRole ? String(staffRole).replace(/_/g, " ") : "Control panel"}
                  </span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {groups.map(g => (
          <SidebarGroup key={g.label ?? "overview"}>
            {g.label && <SidebarGroupLabel>{g.label}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <ConsoleNav items={g.items} activeUrl={activeUrl} />
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {/* Reserve the space while permissions load, so the menu does not jump. */}
        {accessLoading && (
          <SidebarGroup>
            <SidebarGroupContent>
              <div className="space-y-1.5 px-2 py-1.5" aria-hidden>
                {Array.from({ length: 9 }).map((_, n) => (
                  <Skeleton key={n} className="h-7 w-full rounded-md" />
                ))}
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter>
        {!isLoading && dynamicUser && dynamicUser.name && (
          <NavUser
            key={`nav-user-${JSON.stringify(user?.avatar_config) || 'default'}`}
            user={dynamicUser}
          />
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
