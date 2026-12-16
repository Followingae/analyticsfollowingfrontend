"use client"

export const dynamic = 'force-dynamic'

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, Radar, Tag, Users2 } from "lucide-react"
import { SuperadminLayout } from "@/components/layouts/SuperadminLayout"
import { InfluencerDatabasePage } from "@/components/superadmin/influencer-database/InfluencerDatabasePage"
import { CreatorsHubHeader } from "@/components/console/CreatorsHubHeader"
import { NetworkBrowser } from "@/components/scout/NetworkBrowser"
import { useAdminAccess } from "@/hooks/useAdminAccess"
import { cn } from "@/lib/utils"

/**
 * The Creator database: one place for every creator we know (founder, 16 Dec 2026: "if we had
 * good ones country / category wise and team can EASILY filter ... 'With complete details and
 * pricing' and or 'With details (No pricing)' then they can at least KNOW WHO and reach out").
 *
 *   Everyone        the database as it has always been
 *   Ready to use    complete and priced: put them on a proposal
 *   Needs rates     details but no price: ask them for their rates
 *   Found by Scout  everyone light analytics found who is not in the database yet; Scout
 *                   messages them itself, and once it has they move into Needs rates
 *
 * Country, category and size filters are the same on every view. Countries read in one scheme
 * (UAE, KSA ...), so "UAE" finds every row however it was typed.
 */
type View = "all" | "ready" | "no_pricing" | "found"
const VIEWS: { key: View; label: string; icon: typeof Users2 }[] = [
  { key: "all", label: "Everyone", icon: Users2 },
  { key: "ready", label: "Ready to use", icon: CheckCircle2 },
  { key: "no_pricing", label: "Needs rates", icon: Tag },
  { key: "found", label: "Found by Scout", icon: Radar },
]

function Inner() {
  const params = useSearchParams()
  const initial = params.get("data_state")
  const [view, setView] = useState<View>(
    initial === "ready" || initial === "no_pricing" ? initial : params.get("view") === "found" ? "found" : "all")
  const { canDestroy } = useAdminAccess()
  return (
    <>
      {/* The database header below carries Add a creator and Import a spreadsheet, in
          reach of the table they act on. */}
      <CreatorsHubHeader hideAction />
      <div role="tablist" aria-label="Which creators"
           className="mb-ds-4 inline-flex w-fit flex-wrap rounded-full border bg-background p-1">
        {VIEWS.map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" role="tab" aria-selected={view === key} onClick={() => setView(key)}
                  className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm transition",
                                view === key ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
            <Icon className="h-3.5 w-3.5" />{label}
          </button>
        ))}
      </div>
      {view === "found"
        ? <NetworkBrowser defaultSegment="all" canAdd={canDestroy} />
        : <InfluencerDatabasePage key={view} dataState={view === "all" ? null : view} />}
    </>
  )
}

export default function SuperadminInfluencersPage() {
  return (
    <SuperadminLayout>
      <Suspense fallback={null}><Inner /></Suspense>
    </SuperadminLayout>
  )
}
