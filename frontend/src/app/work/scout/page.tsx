"use client"

/**
 * ScoutOutreach, one thing at a time (founder, 2 Jan 2027: "less text heavy").
 *
 *   People      superadmins: everyone Scout knows, In contact or Not yet
 *   Campaigns   pick a campaign, then one step at a time
 *   Discover    the wider network, to find and message new people
 *   Settings    what Scout works on, the email queue and live activity
 *
 * Tab, campaign and creator live in the URL. A creator opens inline under the tabs, never in a drawer.
 */
import * as React from "react"
import { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Globe, Loader2 } from "lucide-react"
import { SuperadminLayout } from "@/components/layouts/SuperadminLayout"
import { Button } from "@/components/ui/button"
import { CampaignBoard, CampaignPicker } from "@/components/scout/CampaignBoard"
import { CreatorQueue } from "@/components/scout/CreatorQueue"
import { CreatorSheet } from "@/components/scout/CreatorSheet"
import { NetworkBrowser } from "@/components/scout/NetworkBrowser"
import { PeopleTable } from "@/components/scout/PeopleTable"
import { ScoutActivity } from "@/components/scout/ScoutActivity"
import { ScoutFocus } from "@/components/scout/ScoutFocus"
import { ScoutHeader } from "@/components/scout/ScoutHeader"
import { ScoutPeople, type ScoutPeopleData } from "@/components/scout/ScoutPeople"
import { useAdminAccess } from "@/hooks/useAdminAccess"
import { cn } from "@/lib/utils"
import { scoutApi, type ScoutCampaignsData } from "@/services/scoutApi"

type Tab = "people" | "campaigns" | "network" | "settings"
const LABEL: Record<Tab, string> = { people: "People", campaigns: "Campaigns", network: "Discover", settings: "Settings" }

const Wait = () => <div className="flex justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
const Failed = ({ retry }: { retry: () => void }) => (
  <div className="flex flex-col items-center gap-3 rounded-[28px] border bg-card px-6 py-14 text-center text-sm">
    <p>This did not load.</p><Button size="sm" variant="outline" className="rounded-full" onClick={retry}>Try again</Button>
  </div>
)

export default function ScoutPageWrapper() {
  return <Suspense fallback={null}><ScoutPage /></Suspense>
}

function People({ onHistory }: { onHistory: (u: string) => void }) {
  const router = useRouter()
  const [d, setD] = useState<ScoutPeopleData | null>(null)
  const [bad, setBad] = useState(false)
  const load = useCallback(async () => {
    try { setD((await scoutApi.knownPeople()).data); setBad(false) } catch { setBad(true) }
  }, [])
  // The first load always runs: a page opened in a background tab must be ready when it is looked at.
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load() }, 120000); return () => clearInterval(t) }, [load])
  if (!d) return bad ? <Failed retry={load} /> : <Wait />
  return <ScoutPeople data={d} onHistory={onHistory} onOpen={u => router.push(`/work/influencers?creator=${encodeURIComponent(u)}`)} />
}

function ScoutPage() {
  const { canDestroy, isSuperAdmin, staffRole, loading } = useAdminAccess()
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const rawTab = params.get("tab")
  const list = params.get("list") || (rawTab === "general" ? "general" : null)
  const creator = params.get("creator")

  const setParams = useCallback((patch: Record<string, string | null>) => {
    const p = new URLSearchParams(params.toString())
    Object.entries(patch).forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k) })
    const qs = p.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [params, pathname, router])
  const openCreator = useCallback((u: string) => setParams({ creator: u }), [setParams])
  const closeCreator = useCallback(() => setParams({ creator: null }), [setParams])

  const tabs: Tab[] = isSuperAdmin ? ["people", "campaigns", "network", "settings"] : ["campaigns", "network", "settings"]
  const tab: Tab = list ? "campaigns" : tabs.includes(rawTab as Tab) ? rawTab as Tab : tabs[0]

  const [camps, setCamps] = useState<ScoutCampaignsData | null>(null)
  const [campsBad, setCampsBad] = useState(false)
  const loadCamps = useCallback(async () => {
    try { setCamps((await scoutApi.campaigns()).data); setCampsBad(false) } catch { setCampsBad(true) }
  }, [])
  // People needs none of this; a creator's own panel does, to message them about a campaign.
  const needsCamps = tab === "campaigns" || tab === "network" || !!creator
  useEffect(() => {
    if (loading || !needsCamps) return
    loadCamps(); const t = setInterval(() => { if (!document.hidden) loadCamps() }, 15000); return () => clearInterval(t)
  }, [loading, needsCamps, loadCamps])

  // The campaign in the URL; otherwise the live one with the most waiting for a person.
  const pick = useMemo(() => {
    if (list) return list
    const wait = (c: ScoutCampaignsData["campaigns"][number]) => (c.to_review ?? 0) + c.to_approve + c.held
    return [...(camps?.campaigns ?? [])].sort((a, b) =>
      Number(b.open_call?.status === "live") - Number(a.open_call?.status === "live") || wait(b) - wait(a))[0]?.list_id ?? null
  }, [list, camps])
  const campaign = camps?.campaigns.find(c => c.list_id === pick)

  return (
    <SuperadminLayout>
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-6 pb-24">
        <ScoutHeader canEdit={canDestroy} campaigns={null} week={null} />
        {loading ? <Wait /> : <>
          <div role="tablist" aria-label="ScoutOutreach" className="inline-flex w-fit max-w-full overflow-x-auto rounded-full border bg-background p-1 text-sm [scrollbar-width:none]">
            {tabs.map(t => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setParams({ tab: t, list: null, creator: null })}
                      className={cn("rounded-full px-3.5 py-1.5 transition sm:px-4", tab === t ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>{LABEL[t]}</button>))}
          </div>

          <CreatorSheet username={creator} onClose={closeCreator} canEdit={canDestroy} campaigns={camps?.campaigns || []} onChanged={loadCamps} />

          {tab === "people" && <People onHistory={openCreator} />}

          {tab === "campaigns" && (!camps ? (campsBad ? <Failed retry={loadCamps} /> : <Wait />) : (
            <div className="flex flex-col gap-10">
              <div className="flex flex-col gap-3">
                <CampaignPicker campaigns={camps.campaigns} pick={pick} onPick={id => setParams({ tab: "campaigns", list: id })} />
                {(camps.general.funnel.contacted > 0 || pick === "general") && <button type="button" aria-pressed={pick === "general"} onClick={() => setParams({ tab: "campaigns", list: "general" })}
                        className={cn("inline-flex w-fit items-center gap-1.5 text-sm hover:text-foreground", pick === "general" ? "font-medium" : "text-muted-foreground")}>
                  <Globe className="h-4 w-4" />Join Following, {camps.general.funnel.contacted.toLocaleString()} contacted</button>}
              </div>
              {pick === "general" ? <PeopleTable listId="general" mode="general" onOpen={openCreator} />
                : campaign ? <CampaignBoard key={campaign.list_id} campaign={campaign} canEdit={canDestroy} isSuperAdmin={isSuperAdmin} staffRole={staffRole}
                                            onOpen={openCreator} onCampaignsChanged={loadCamps} />
                : <p className="rounded-[28px] border bg-card px-6 py-14 text-center text-sm text-muted-foreground">{pick ? "This campaign is no longer on Scout." : "No campaigns yet."}</p>}
            </div>))}

          {tab === "network" && <NetworkBrowser defaultSegment="light" canAdd={canDestroy} onOpen={openCreator} dmCampaigns={camps?.campaigns || []} />}

          {tab === "settings" && <div className="flex flex-col gap-10">
            <ScoutFocus canApprove={canDestroy} isSuperAdmin={isSuperAdmin} />
            {isSuperAdmin && <CreatorQueue onOpen={openCreator} />}
            <ScoutActivity onOpenList={id => setParams({ tab: "campaigns", list: id })} />
          </div>}
        </>}
      </div>
    </SuperadminLayout>
  )
}
