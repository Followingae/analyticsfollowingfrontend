"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { useTheme } from "next-themes"
import { useEnhancedAuth } from "@/contexts/EnhancedAuthContext"
import { useCommercialAccount } from "@/hooks/useCommercialAccount"
import { brandProposalViewApi } from "@/services/adminProposalMasterApi"
import { useViewOnly } from "@/lib/viewOnly"
import { SsSidebarGroup, SsSidebarFooter } from "@/components/ss/SsSidebar"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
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
} from "@/components/ui/sidebar"
import {
  Crown,
  LayoutDashboard as IconDashboard,
  HelpCircle as IconHelp,
  BookOpen as IconGuide,
  Settings as IconSettings,
  Users as IconUsers,
  Target as IconTarget,
  CreditCard as IconCreditCard,
  Compass as IconCompass,
  List as IconList,
  FileText as IconFileText,
  FileCheck2 as IconDocuments,
  Wallet as IconWallet,
  Bell as IconBell,
  Radar as IconRadar,
  PlayCircle as IconReview,
  NotebookPen as IconBrief,
} from "lucide-react"

function ThemeLogo() {
  const { theme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  
  React.useEffect(() => {
    setMounted(true)
  }, [])
  
  if (!mounted) {
    return (
      <Image
        src="/followinglogo.svg"
        alt="Following Logo"
        width={120}
        height={32}
        priority
        className="object-contain w-30 h-8"
      />
    )
  }
  
  const isDark = resolvedTheme === 'dark' || theme === 'dark'
  const logoSrc = isDark ? "/Following Logo Dark Mode.svg" : "/followinglogo.svg"
  
  return (
    <Image
      src={logoSrc}
      alt="Following Logo"
      width={120}
      height={32}
      priority
      className="object-contain w-30 h-8"
    />
  )
}

export function EnhancedAppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user, isLoading, hasRole } = useEnhancedAuth()

  // Dynamic user data
  const dynamicUser = React.useMemo(() => {
    if (!user) return null
    
    const getDisplayName = () => {
      if (user.first_name && user.last_name) {
        return `${user.first_name} ${user.last_name}`
      }
      if (user.full_name) {
        return user.full_name
      }
      if (user.first_name) {
        return user.first_name
      }
      return null
    }

    return {
      name: getDisplayName(),
      email: user.email,
      avatar: user.profile_picture_url || null,
      avatar_config: user.avatar_config,
    }
  }, [user])

  // Which modules this account holds. Drives what is in the menu at all.
  const { owns } = useCommercialAccount()

  // A viewer login (one client's proposal, read only) gets the dashboard and its
  // proposals and nothing else: every other item would lead somewhere it may not go.
  const { scoped: viewerOnly } = useViewOnly()

  /* Proposals waiting on this client, as a count on the nav item.
   *
   * A proposal we have sent is the one thing in the product where WE are waiting on THEM,
   * and until now nothing said so anywhere they would look: it sat on /proposals and a
   * client who did not open that page had no idea it had arrived. The server counts sent,
   * in_review and more_requested - everything not yet answered - and has always returned it
   * as `pending_count`.
   *
   * limit: 1 because we want the count, not the list. The count is computed over all of
   * them regardless of the page size. */
  const [pendingProposals, setPendingProposals] = React.useState(0)
  React.useEffect(() => {
    let dead = false
    brandProposalViewApi.listProposals({ limit: 1 })
      .then((r) => { if (!dead) setPendingProposals(r?.pending_count ?? 0) })
      .catch(() => { /* a badge that cannot load is no badge, never a zero shown as news */ })
    return () => { dead = true }
  }, [])

  // Base navigation items - only actual existing pages
  const getNavigationData = () => {
    const searchAnalytics = [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: IconDashboard,
      },
      // One Creators hub: every creator surface lives under a single group
      // (Discover | My Creators | Shared With Me | Lists) instead of being
      // scattered across 4 top-level destinations.
      {
        title: "Creators",
        url: "/creators",
        icon: IconUsers,
        items: [
          { title: "Discover", url: "/discover" },
          { title: "My Creators", url: "/creators" },
          { title: "Shared With Me", url: "/shared-influencers" },
          { title: "Lists", url: "/my-lists" },
        ],
      },
    ]

    const management = [
      {
        title: "Campaigns",
        url: "/campaigns",
        icon: IconTarget,
      },
      {
        title: "Proposals",
        url: "/proposals",
        icon: IconFileText,
        badge: pendingProposals,
      },
      // One queue of content waiting on the brand, over every kind of campaign.
      { title: "Review", url: "/content-review", icon: IconReview },
      // Their own briefs. New brief shows on the page only where the server has it on.
      { title: "Briefs", url: "/briefs", icon: IconBrief },
      // Inflink, and ONLY for an account that holds the module it is sold in.
      //
      // It was pulled from this menu on 2026-09-18 because it stood in every brand's
      // sidebar as an invitation, whether or not they had bought it, to start a deal
      // in a way we were not running. It is back on the entitlement instead: `owns.run`
      // is the same module the backend gates POST /api/v1/briefs on, so a brand sees
      // the entry exactly when the writes behind it will be allowed. An account
      // without it has no dead link to find.
      ...(owns.run ? [{
        title: "Inflink",
        url: "/inflink",
        icon: IconRadar,
      }] : []),
      // Creator Contracting, and ONLY for an account that holds it. It is bought, never
      // granted by a tier, so there is nothing to tease here: an account without it has no
      // route to buy it from this menu and a dead link would be worse than an absent one.
      // `owns.mor` is answered by the billing status, which reports the account's real
      // entitlements. It used to report none, which is why switching the module on for a
      // client changed nothing they could see.
      ...(owns.mor ? [{
        title: "Creator Contracting",
        url: "/mor",
        icon: IconWallet,
      }] : []),
    ]

    const more = [
      // Cashback Pool lives inside Billing now (/billing?tab=cashback-pool) —
      // one commercial home, no duplicate destination.
      {
        title: "Billing",
        url: "/billing",
        icon: IconCreditCard,
      },
      // Beside Billing, because they are the two halves of the same question: what have I
      // been charged, and where is the paperwork for it. A client could reach exactly one
      // signed agreement before this, on whichever campaign they happened to open.
      {
        title: "Documents",
        url: "/documents",
        icon: IconDocuments,
      },
      {
        title: "Settings",
        url: "/settings",
        icon: IconSettings,
      },
      {
        // Above support on purpose: most of what people email to ask is answered here, and
        // an unread guide is the same as no guide.
        title: "How this works",
        url: "/guide",
        // A different icon from Help & Support: two items in one list sharing one glyph
        // makes the glyph decoration rather than a way to tell them apart.
        icon: IconGuide,
      },
      {
        // Clients get support, not our internal walkthroughs.
        title: "Help & Support",
        url: "mailto:partners@following.ae",
        icon: IconHelp,
      },
      // Include upgrade for free users only — point at the plan comparison, not
      // /billing (which is already the "Billing" item above).
      ...(hasRole('brand_free') ? [{
        title: "Upgrade Plan",
        url: "/pricing",
        icon: Crown,
      }] : [])
    ]

    return { searchAnalytics, management, more }
  }

  const data = getNavigationData()
  const viewerItems = viewerOnly
    ? [...data.searchAnalytics.filter((i) => i.url === "/dashboard"),
       ...data.management.filter((i) => i.url === "/proposals")]
    : []

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/" className="flex items-center">
                <ThemeLogo />
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="[scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {viewerOnly ? (
          <SidebarGroup>
            <SidebarGroupLabel>View only</SidebarGroupLabel>
            <SidebarGroupContent>
              <NavMain items={viewerItems} />
            </SidebarGroupContent>
          </SidebarGroup>
        ) : (<>
        {/* Search & Analytics Section */}
        <SidebarGroup>
          {/* Was "Search & Analytics", which promised a search this group does not contain:
              search lives in the top bar. These items are the creators you have and the
              numbers about them. */}
          <SidebarGroupLabel>Home</SidebarGroupLabel>
          <SidebarGroupContent>
            <NavMain items={data.searchAnalytics} />
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Intelligence: the six self-serve modules, each with its status. */}
        <SsSidebarGroup />

        {/* Management Section */}
        <SidebarGroup>
          <SidebarGroupLabel>Campaigns</SidebarGroupLabel>
          <SidebarGroupContent>
            <NavMain items={data.management} />
          </SidebarGroupContent>
        </SidebarGroup>

        {/* More Section — pinned to the bottom only on desktop; on the mobile
            sheet it follows Management directly (no dead void mid-menu). */}
        <SidebarGroup className="md:mt-auto">
          <SidebarGroupContent>
            <MoreGrid items={data.more} />
          </SidebarGroupContent>
        </SidebarGroup>
        </>)}
      </SidebarContent>
      
      <SidebarFooter>
        {/* Credits meter + Top up, and the brief card that is always here. */}
        {!viewerOnly && <SsSidebarFooter />}
        {!isLoading && dynamicUser && dynamicUser.name && (
          <NavUser 
            key={`nav-user-${JSON.stringify(user?.avatar_config) || 'default'}`}
            user={dynamicUser} 
          />
        )}
      </SidebarFooter>
    </Sidebar>
  )
}

/** Billing, Documents, Settings, guide and help as one compact grid of small tiles
 *  instead of a long list, so the menu fits without a scroll bar. */
function MoreGrid({ items }: { items: { title: string; url: string; icon?: React.ComponentType<{ className?: string }> }[] }) {
  const pathname = usePathname()
  return (
    <div className="grid grid-cols-3 gap-1.5 px-1">
      {items.map((it) => {
        const Icon = it.icon
        const on = pathname?.startsWith(it.url)
        const short = it.title.replace('How this works', 'Guide').replace('Help & Support', 'Help').replace('Upgrade Plan', 'Upgrade')
        return (
          <a key={it.title} href={it.url} title={it.title}
            className={`group flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[11px] font-medium transition-all duration-200 hover:-translate-y-0.5 hover:bg-sidebar-accent ${on ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
            {Icon && <Icon className="size-4 transition-transform duration-300 group-hover:scale-110" />}
            <span className="truncate">{short}</span>
          </a>
        )
      })}
    </div>
  )
}
