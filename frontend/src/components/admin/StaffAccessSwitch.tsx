"use client"

/**
 * Staff access switch (Limits and switches). Leadership sees it; only a superadmin can
 * turn it. Off by default: while off, every route answers as before.
 */

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { CARD } from "@/components/console/primitives"
import { Switch } from "@/components/ui/switch"
import { API_CONFIG } from "@/config/api"
import { fetchWithAuth } from "@/utils/apiInterceptor"

const ENDPOINT = `${API_CONFIG.BASE_URL}/api/v1/admin/system/staff-access`

const ROLE_LABEL: Record<string, string> = {
  cofounder: "Co-founder",
  ceo: "CEO",
  business_development: "Sales",
  account_manager: "Account management",
  talent_manager: "Talent",
}

interface State {
  enabled: boolean
  can_change: boolean
  widens: { area: string; roles: string[] }[]
  unchanged: string
}

export function StaffAccessSwitch() {
  const [s, setS] = useState<State | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    // 403 for anyone outside leadership: the section simply does not show.
    fetchWithAuth(ENDPOINT)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.data && setS(j.data))
      .catch(() => {})
  }, [])

  if (!s) return null

  const flip = async (on: boolean) => {
    setSaving(true)
    try {
      const r = await fetchWithAuth(ENDPOINT, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: on }),
      })
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || "Could not save")
      setS({ ...s, enabled: on })
      toast.success(on ? "Staff access is on" : "Staff access is off")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save")
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className={`${CARD} p-ds-4`}>
      <div className="flex items-start gap-ds-3">
        <div className="min-w-0 flex-1">
          <p className="text-ds-label">Staff access</p>
          <p className="mt-ds-1 text-ds-body-sm text-muted-foreground">
            Lets the roles below do these actions themselves. Off means only you can.
          </p>
        </div>
        <Switch
          checked={s.enabled}
          disabled={!s.can_change || saving}
          onCheckedChange={flip}
          aria-label="Staff access"
        />
      </div>
      <ul className="mt-ds-3 divide-y divide-black/[0.06] dark:divide-white/[0.07]">
        {s.widens.map((w) => (
          <li key={w.area} className="flex items-center justify-between gap-ds-3 py-ds-2">
            <span className="text-ds-body-sm">{w.area}</span>
            <span className="shrink-0 text-ds-body-sm text-muted-foreground">
              {w.roles.map((r) => ROLE_LABEL[r] || r).join(", ")}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-ds-3 text-ds-body-sm text-muted-foreground">Always yours only: {s.unchanged}</p>
      {!s.can_change && (
        <p className="mt-ds-1 text-ds-body-sm text-muted-foreground">Only the founder can change this.</p>
      )}
    </section>
  )
}
