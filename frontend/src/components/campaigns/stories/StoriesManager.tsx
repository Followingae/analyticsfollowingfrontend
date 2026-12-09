"use client"

/**
 * Stories, on the team side of a campaign's Performance tab. A story has no link to paste,
 * so a creator is added by handle, then their frames, their insights screenshots and the
 * numbers on those screenshots go on their card. Nothing reaches the client report until
 * the card is released.
 */

import { useCallback, useEffect, useState } from "react"
import { Check, Copy, Eye, EyeOff, ImagePlus, Link2, Loader2, Plus, Trash2, Upload, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { StoriesReport } from "./StoriesReport"
import { contentAdminApi } from "@/services/contentDeliveryApi"
import {
  campaignStoriesApi, STORY_METRICS, type CampaignStory, type StoryMetricKey, type StoryTotals,
} from "@/services/campaignStoriesApi"

const SITE = typeof window !== "undefined" ? window.location.origin : "https://platform.following.ae"

function StoryCard({ s, onChanged }: { s: CampaignStory; onChanged: () => void }) {
  const [m, setM] = useState<Record<string, string>>(
    Object.fromEntries(STORY_METRICS.map(({ key }) => [key, s.metrics[key] != null ? String(s.metrics[key]) : ""])))
  const [date, setDate] = useState(s.posted_on ?? "")
  const [busy, setBusy] = useState<string | null>(null)

  const dirty = date !== (s.posted_on ?? "")
    || STORY_METRICS.some(({ key }) => m[key] !== (s.metrics[key] != null ? String(s.metrics[key]) : ""))

  const run = async (what: string, fn: () => Promise<unknown>, ok?: string) => {
    setBusy(what)
    try { await fn(); if (ok) toast.success(ok); onChanged() }
    catch (e) { toast.error(e instanceof Error ? e.message : "That did not work") }
    finally { setBusy(null) }
  }

  const save = () => {
    const metrics: Partial<Record<StoryMetricKey, number | null>> = {}
    for (const { key } of STORY_METRICS) {
      const v = m[key].replace(/[,\s]/g, "")
      if (v === "") metrics[key] = null
      else if (!/^\d+$/.test(v)) { toast.error("Numbers only, no decimals."); return }
      else metrics[key] = Number(v)
    }
    void run("save", () => campaignStoriesApi.edit(s.id, { posted_on: date || null, metrics }), "Saved")
  }

  const pick = (kind: "frames" | "insights") => {
    const el = document.createElement("input")
    el.type = "file"; el.multiple = true
    el.accept = kind === "frames" ? "image/*,video/mp4,video/quicktime,video/webm" : "image/*"
    el.onchange = () => {
      const files = Array.from(el.files || [])
      if (files.length) void run(kind, () => campaignStoriesApi.upload(s.id, kind, files),
        `${files.length} file${files.length === 1 ? "" : "s"} added`)
    }
    el.click()
  }

  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-3">
        {s.avatar
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={s.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
          : <span className="grid h-10 w-10 place-items-center rounded-full bg-muted text-xs font-semibold uppercase">{s.username.slice(0, 2)}</span>}
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium">@{s.username}</div>
          <div className="text-xs text-muted-foreground">
            {s.followers != null ? `${new Intl.NumberFormat("en").format(s.followers)} followers · ` : ""}
            {s.frames.length} frame{s.frames.length === 1 ? "" : "s"} · {s.insights.length} insights screenshot{s.insights.length === 1 ? "" : "s"}
          </div>
        </div>
        <Button size="sm" variant={s.released ? "secondary" : "default"} disabled={!!busy}
                onClick={() => run("rel", () => campaignStoriesApi.edit(s.id, { released: !s.released }),
                  s.released ? "Hidden from the client report" : "On the client report")}>
          {s.released ? <EyeOff className="mr-1.5 h-3.5 w-3.5" /> : <Eye className="mr-1.5 h-3.5 w-3.5" />}
          {s.released ? "Hide from client" : "Release to client"}
        </Button>
        <Button size="sm" variant="ghost" disabled={!!busy} aria-label="Remove creator"
                onClick={() => { if (window.confirm(`Take @${s.username} off this campaign's stories?`))
                  void run("del", () => campaignStoriesApi.remove(s.id), "Removed") }}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* frames */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {s.frames.map((f) => (
          <div key={f.url} className="group relative aspect-[9/16] w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
            {f.kind === "video"
              ? <video src={f.url + "#t=0.1"} muted playsInline preload="metadata" className="h-full w-full object-cover" />
              // eslint-disable-next-line @next/next/no-img-element
              : <img src={f.url} alt="" className="h-full w-full object-cover" />}
            <button aria-label="Remove frame"
                    onClick={() => run("rm", () => campaignStoriesApi.removeFile(s.id, "frames", f.url))}
                    className="absolute right-1 top-1 hidden rounded-full bg-black/60 p-0.5 text-white group-hover:block">
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <button onClick={() => pick("frames")} disabled={!!busy}
                className="grid aspect-[9/16] w-20 shrink-0 place-items-center rounded-lg border border-dashed text-muted-foreground hover:bg-muted/50">
          {busy === "frames" ? <Loader2 className="h-4 w-4 animate-spin" /> : <span className="flex flex-col items-center gap-1 text-[10px]"><ImagePlus className="h-4 w-4" />Frames</span>}
        </button>
      </div>

      {/* numbers + proof */}
      <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto]">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label className="space-y-1">
            <span className="text-[11px] text-muted-foreground">Posted on</span>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-8" />
          </label>
          {STORY_METRICS.map(({ key, label }) => (
            <label key={key} className="space-y-1">
              <span className="text-[11px] text-muted-foreground">{label}</span>
              <Input value={m[key]} inputMode="numeric" placeholder="not given"
                     onChange={(e) => setM({ ...m, [key]: e.target.value })} className="h-8 tabular-nums" />
            </label>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex gap-1.5">
            {s.insights.map((f) => (
              <a key={f.url} href={f.url} target="_blank" rel="noreferrer"
                 className="relative block h-16 w-10 overflow-hidden rounded-md bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt="" className="h-full w-full object-cover" />
              </a>
            ))}
          </div>
          <Button size="sm" variant="outline" onClick={() => pick("insights")} disabled={!!busy}>
            {busy === "insights" ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Upload className="mr-1.5 h-3.5 w-3.5" />}
            Insights screenshots
          </Button>
          <Button size="sm" onClick={save} disabled={!dirty || !!busy}>
            {busy === "save" && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}Save numbers
          </Button>
        </div>
      </div>
    </div>
  )
}

export function StoriesManager({ campaignId }: { campaignId: string }) {
  const [stories, setStories] = useState<CampaignStory[]>([])
  const [totals, setTotals] = useState<StoryTotals | null>(null)
  const [loading, setLoading] = useState(true)
  const [handles, setHandles] = useState("")
  const [adding, setAdding] = useState(false)
  const [link, setLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [preview, setPreview] = useState(false)

  const load = useCallback(async () => {
    try {
      const d = await campaignStoriesApi.list(campaignId)
      setStories(d.stories); setTotals(d.totals)
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not read the stories") }
    finally { setLoading(false) }
  }, [campaignId])
  useEffect(() => { void load() }, [load])

  const add = async () => {
    const list = handles.split(/[\s,]+/).map((h) => h.trim()).filter(Boolean)
    if (!list.length) return
    setAdding(true)
    try {
      const r = await campaignStoriesApi.add(campaignId, list)
      toast.success(`${r.added} added${r.already_here ? `, ${r.already_here} already here` : ""}`)
      setHandles(""); await load()
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not add them") }
    finally { setAdding(false) }
  }

  const share = async () => {
    try {
      const r = await campaignStoriesApi.share(campaignId)
      const url = `${SITE}/r/${r.token}`
      setLink(url)
      await navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }).catch(() => {})
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not make the link") }
  }

  const released = stories.filter((s) => s.released)

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Stories</h2>
          <p className="text-xs text-muted-foreground">
            Stories have no link. Add the creator, then their frames, their insights screenshots and the numbers on them.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {released.length > 0 && (
            <Button size="sm" variant="outline" onClick={() => setPreview((p) => !p)}>
              <Eye className="mr-1.5 h-3.5 w-3.5" />{preview ? "Back to editing" : "Preview as the client"}
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={share}>
            {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Link2 className="mr-1.5 h-3.5 w-3.5" />}
            {copied ? "Link copied" : "Public report link"}
          </Button>
        </div>
      </div>

      {link && (
        <div className="flex items-center gap-2 rounded-full border bg-muted/30 py-1 pl-3 pr-1">
          <a href={link} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate font-mono text-xs hover:underline">{link}</a>
          <Button size="sm" variant="ghost" className="h-7" onClick={() => navigator.clipboard.writeText(link)}>
            <Copy className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}

      {preview ? (
        <StoriesReport stories={released} totals={null} play={(id) => contentAdminApi.playback(campaignId, id)} />
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <Textarea value={handles} onChange={(e) => setHandles(e.target.value)} rows={1}
                      placeholder="@handles, one or many" className="min-h-[38px] min-w-[260px] flex-1" />
            <Button onClick={add} disabled={adding || !handles.trim()}>
              {adding ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Plus className="mr-1.5 h-3.5 w-3.5" />}
              Add creators
            </Button>
          </div>
          {loading
            ? <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Reading the stories</div>
            : stories.length > 0 && (
              <>
                <p className="text-xs text-muted-foreground">
                  {released.length} of {stories.length} on the client report
                  {totals?.frames ? ` · ${totals.frames} frames` : ""}
                </p>
                <div className="space-y-3">
                  {stories.map((s) => <StoryCard key={s.id + JSON.stringify(s.metrics) + s.posted_on} s={s} onChanged={load} />)}
                </div>
              </>
            )}
        </>
      )}
    </section>
  )
}
