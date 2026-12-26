"use client"

/**
 * Following app campaigns on Inflink: the founder's switch, and what came of each campaign
 * that went across. One card at the top of App campaigns. Nothing is sent while it is off.
 */
import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { inflinkCampaignsApi } from "@/services/faAdminApi"

interface Row {
  campaign_id: string
  name: string
  brand_name: string | null
  state: "pending" | "open" | "closed"
  matched: number | null
  reachable: number | null
  close_reason: string | null
  last_error: string | null
  applied: number
  selected: number
}

const CLOSED: Record<string, string> = { full: "Full", ended: "Ended", paused: "Paused" }

export function InflinkCampaigns() {
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [rows, setRows] = useState<Row[]>([])
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await inflinkCampaignsApi.overview()
      if (!res?.success) throw new Error()
      setEnabled(!!res.data.config?.enabled)
      setRows(res.data.campaigns ?? [])
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [])
  useEffect(() => { load() }, [load])

  const flip = async (on: boolean) => {
    setBusy(true)
    try {
      const res = await inflinkCampaignsApi.setEnabled(on)
      if (!res?.success) throw new Error()
      setEnabled(on)
      toast.success(on ? "On. New campaigns go to Inflink creators" : "Off. Nothing new goes to Inflink")
    } catch {
      toast.error("That did not go through")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center gap-4 p-4 sm:px-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-foreground dark:bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/enrolment/inflink-logo-white.png" alt="Inflink" className="w-7 object-contain" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold tracking-tight">Inflink creators</h2>
          <p className="text-sm text-muted-foreground">
            {failed ? "Could not be read just now."
              : enabled === null ? "Checking"
                : enabled ? "New campaigns go to them too." : "Off. New campaigns stay in the Following app."}
          </p>
        </div>
        {busy && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
        <Switch checked={!!enabled} disabled={busy || failed || enabled === null} onCheckedChange={flip}
          aria-label="Send new campaigns to Inflink creators" />
      </div>
      {rows.length > 0 && (
        <ul className="divide-y border-t">
          {rows.map((r) => (
            <li key={r.campaign_id}>
              <Link href={`/superadmin/fa/campaigns/${r.campaign_id}`}
                className="flex flex-col gap-3 px-4 py-3 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:px-5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{r.name}</span>
                  <span className={cn("block truncate text-xs text-muted-foreground", r.last_error && "text-destructive")}>
                    {r.last_error ? "Not through yet, trying again"
                      : r.state === "closed" ? CLOSED[r.close_reason ?? ""] ?? "Closed"
                        : r.state === "pending" ? "On its way" : "Open"}
                  </span>
                </span>
                <span className="grid grid-cols-3 gap-4 sm:w-72 sm:text-right">
                  <Figure n={r.matched} label="reached" />
                  <Figure n={r.applied} label="applied" />
                  <Figure n={r.selected} label="selected" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Figure({ n, label }: { n: number | null; label: string }) {
  return (
    <span>
      <span className="block text-base font-semibold tabular-nums">{n ?? "–"}</span>
      <span className="block text-xs text-muted-foreground">{label}</span>
    </span>
  )
}
