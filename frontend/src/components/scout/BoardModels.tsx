"use client"

/**
 * Column 3 of the Inflink models campaign: every model who answered the invite on Instagram and
 * how far each got, read live from Inflink: what they still have to do, or that their page is
 * open. Nothing here is a client roster.
 */
import * as React from "react"
import { Smartphone, Store, UserRoundCheck } from "lucide-react"
import type { ModelLead, ModelLeads } from "@/services/scoutApi"
import { Face } from "./outreachParts"
import { compact } from "./WorkerPill"

const STATUS: Record<ModelLead["status"], { label: string; tone: string }> = {
  interested: { label: "Interested", tone: "bg-muted text-foreground" },
  android_sent: { label: "Sent the app link", tone: "bg-[#d3ff02] text-[#111]" },
  ios_waitlist: { label: "iPhone launch list", tone: "bg-violet-100 text-violet-900" },
  ios_sent: { label: "Sent the app link", tone: "bg-[#d3ff02] text-[#111]" },
  already_member: { label: "Already on Inflink", tone: "bg-muted text-muted-foreground" },
  declined: { label: "Not interested", tone: "bg-muted text-muted-foreground" },
}

/** How far they really are, when Inflink knows them; otherwise where the chat stands. */
function stage(l: ModelLead): { label: string; tone: string } {
  const p = l.progress
  if (!p?.found) return STATUS[l.status]
  if (p.page) return { label: l.in_bio ? "Live, link in bio" : "Page live", tone: "bg-[#d3ff02] text-[#111]" }
  return { label: p.missing?.[0]?.label || "Setting up", tone: "bg-amber-100 text-amber-900" }
}

export function modelsJoined(d: ModelLeads | null): number | null {
  if (!d) return null
  return (d.counts.android_sent || 0) + (d.counts.ios_sent || 0) + (d.counts.ios_waitlist || 0)
}

export function BoardModels({ data, onOpen }: { data: ModelLeads | null; onOpen: (u: string) => void }) {
  if (!data) return null
  const c = data.counts
  const tiles: [React.ReactNode, number, string][] = [
    [<Smartphone key="a" className="h-4 w-4" />, (c.android_sent || 0) + (c.ios_sent || 0) + (c.ios_waitlist || 0), "sent the app link"],
    [<UserRoundCheck key="s" className="h-4 w-4" />, data.items.filter(l => l.progress?.found).length, "signed up"],
    [<Store key="p" className="h-4 w-4" />, data.items.filter(l => l.progress?.page).length, "pages live"],
  ]
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {tiles.map(([icon, n, label]) => (
          <div key={label} className="flex flex-col gap-1 rounded-2xl border bg-background p-3">
            <span className="text-muted-foreground">{icon}</span>
            <span className="text-2xl font-semibold tabular-nums tracking-tight">{n.toLocaleString()}</span>
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
      {data.items.length === 0 ? (
        <p className="px-1 py-6 text-center text-sm text-muted-foreground">Models who answer the invite land here.</p>
      ) : data.items.map(l => (
        <button key={l.id} type="button" onClick={() => onOpen(l.username)}
                className="flex items-center gap-3 rounded-2xl border bg-background p-3 text-left transition-colors hover:border-foreground/30">
          <Face c={{ avatar: l.avatar, username: l.username, full_name: l.full_name }} size={36} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">@{l.username}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {[l.followers ? `${compact(l.followers)} followers` : null, l.city, l.device === "iphone" ? "iPhone" : l.device === "android" ? "Android" : null]
                .filter(Boolean).join(" · ")}
            </span>
          </span>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${stage(l).tone}`}>{stage(l).label}</span>
        </button>
      ))}
    </>
  )
}
