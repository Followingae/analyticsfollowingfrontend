"use client"

/**
 * Public, view-only casting board for Truth & Dare Night (29 Nov 2026). Shows ScoutAI's work
 * live: reach, replies, screening, seats. No actions, no personal data (handles are shortened
 * server-side). Founder, 28 Nov 2026.
 */
import { useEffect, useState } from "react"
import { ScoutAvatar } from "@/components/roster/ScoutAvatar"


type Person = { who: string; step: number; of: number; at: string }
type Event = { t: string; kind: string; text: string; who: string }
type Pick = { handle: string; nationality: string | null; iso: string | null; base: string; followers: number | null; avatar: string | null }
type Data = {
  shortlist?: Pick[]
  updated: string; reached: number; whatsapp_sent: number; app_push: number; replied: number; interested: number
  talking: number; ready: number; scout_messages: number; in_progress: Person[]; events: Event[]
}

const LIME = "#d3ff02", AMBER = "#ffb547", TRACK = "#26212d"
const fmt = (n: number) => (n || 0).toLocaleString("en-US")
function ago(iso: string, now: number) {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000)
  if (s < 60) return "now"
  if (s < 3600) return `${Math.floor(s / 60)}m`
  return `${Math.floor(s / 3600)}h`
}

function Ring({ frac, color, width }: { frac: number; color: string; width: number }) {
  const r = 50 - width / 2, C = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac || 0))
  return (
    <svg viewBox="0 0 100 100" className="ringsvg">
      <circle cx="50" cy="50" r={r} fill="none" stroke={TRACK} strokeWidth={width} />
      <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
              strokeDasharray={`${C * f} ${C}`} style={{ transition: "stroke-dasharray .8s ease" }} />
    </svg>
  )
}

function useCount(target: number) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let raf = 0
    const from = v, t0 = performance.now()
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 800)
      setV(Math.round(from + (target - from) * p))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])
  return v
}

export default function LiveBoard({ fontClass }: { fontClass: string }) {
  const [d, setD] = useState<Data | null>(null)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    let alive = true
    const load = () => fetch(`/live/truth-dare/data?t=${Date.now()}`, { cache: "no-store" })
      .then(r => (r.ok ? r.json() : null)).then(j => { if (alive && j && !j.error) setD(j) }).catch(() => {})
    load()
    const a = setInterval(load, 20000), b = setInterval(() => setNow(Date.now()), 15000)
    return () => { alive = false; clearInterval(a); clearInterval(b) }
  }, [])
  const reached = useCount(d?.reached || 0)

  const stages: [string, number, number, string][] = d ? [
    ["Replied", d.replied, d.reached, "#8c8497"],
    ["Interested", d.interested, d.replied, LIME],
    ["Screening", d.talking, d.interested, LIME],
    ["Ready", d.ready, 15, AMBER],
  ] : []

  return (
    <main className={`lv ${fontClass}`}>
      <style>{CSS}</style>
      <div className="wrap">
        <div className="top">
          <div className="orb"><ScoutAvatar size={96} state="working" /></div>
          <div className="status label"><i />Casting live{d ? ` · ${ago(d.updated, now)}` : ""}</div>
          <h1>Truth &amp; Dare Night</h1>
          <div className="meta">Al Manhal, Abu Dhabi · Sun 29 Nov · 5pm</div>
        </div>

        <div className="reach">
          <div className="label">Creators reached</div>
          <div className="big">{fmt(reached)}</div>
          <div className="split"><span><b>{fmt(d?.whatsapp_sent || 0)}</b> WhatsApp</span><span><b>{fmt(d?.app_push || 0)}</b> app</span></div>
        </div>

        <div className="pipe">
          {stages.map(([label, n, of, color]) => (
            <div className="stage" key={label}>
              <div className="ring"><Ring frac={of ? n / of : 0} color={color} width={9} /><div className="n">{fmt(n)}</div></div>
              <div className="label small">{label}</div>
            </div>
          ))}
        </div>

        <div>
          <div className="head"><span className="label">Ready for your pick</span><span className="label"><b>{d?.shortlist?.length || 0}</b></span></div>
          <div className="picks">
            {(d?.shortlist || []).map(p => (
              <a className="pick" key={p.handle} href={`https://www.instagram.com/${encodeURIComponent(p.handle)}/`} target="_blank" rel="noopener noreferrer">
                <span className="pav">
                  {p.avatar && p.avatar.startsWith("https://")
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={p.avatar} alt="" />
                    : <span>{(p.handle[0] || "•").toUpperCase()}</span>}
                </span>
                <span className="pmid">
                  <span className="phandle">@{p.handle}</span>
                  <span className="pmeta">
                    {p.iso && /^[a-z]{2}$/.test(p.iso) && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="flag" src={`https://flagcdn.com/w40/${p.iso}.png`} alt="" />
                    )}
                    {p.nationality || "Nationality pending"}
                    {p.followers ? ` · ${fmt(p.followers)} followers` : ""}
                  </span>
                  <span className="pbase">{p.base} · all checks passed</span>
                </span>
                <span className="parrow">↗</span>
              </a>
            ))}
            {d && !(d.shortlist || []).length && <div className="none">Screened creators appear here</div>}
          </div>
        </div>

        <div>
          <div className="head"><span className="label">Seats</span><span className="label"><b>{d?.ready || 0}</b> / 15</span></div>
          <div className="seats">
            {Array.from({ length: 15 }).map((_, i) => <div key={i} className={`seat${d && i < d.ready ? " ready" : ""}`} />)}
          </div>
        </div>

        <div>
          <div className="head"><span className="label">Talking to ScoutAI</span><span className="label"><b>{d?.talking || 0}</b></span></div>
          <div className="faces">
            {(d?.in_progress || []).map((p, i) => (
              <div className="face" key={`${p.who}-${i}`} title={p.who}>
                <Ring frac={p.step / p.of} color={LIME} width={8} />
                <span>{(p.who.replace("@", "")[0] || "•").toUpperCase()}</span>
              </div>
            ))}
            {d && !d.in_progress.length && <div className="none">Waiting for replies</div>}
          </div>
        </div>

        <div>
          <div className="head"><span className="label">Live</span><span className="label">{d ? `${fmt(d.scout_messages)} replies sent` : ""}</span></div>
          <div className="feed">
            {(d?.events || []).filter(e => e.kind === "reply" || e.kind === "ready").slice(0, 8).map((e, i) => (
              <div className="row" key={`${e.t}-${i}`}>
                <i className={`dot ${e.kind}`} />
                <div className="who">{e.who} <em>{e.kind === "ready" ? "screened" : "interested"}</em></div>
                <div className="ago">{ago(e.t, now)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="note">Every creator is confirmed by the Following team.</div>
      </div>
    </main>
  )
}

const CSS = `
.lv{--ink:#0c0a0f;--panel:#15121a;--line:#26212d;--fg:#f4f1f7;--dim:#8c8497;--faint:#4b4454;--lime:${LIME};--on-lime:#0f1206;--amber:${AMBER};
  min-height:100vh;background:var(--ink);color:var(--fg);font-family:var(--lv-display),ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased;color-scheme:dark}
.lv *{box-sizing:border-box}
.lv .wrap{max-width:480px;margin:0 auto;padding:32px max(20px,env(safe-area-inset-right,0px)) 48px max(20px,env(safe-area-inset-left,0px));display:flex;flex-direction:column;gap:36px}
.lv .label{font:500 11px/1 var(--lv-mono),ui-monospace,Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--dim)}
.lv .label b{color:var(--fg);font-weight:600}
.lv .label.small{font-size:10px;letter-spacing:.12em;text-align:center}
.lv .top{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}
.lv .orb{position:relative;width:112px;height:112px;border-radius:50%;background:var(--lime);display:grid;place-items:center}
.lv .orb::before,.lv .orb::after{content:"";position:absolute;inset:0;border-radius:50%;border:1.5px solid var(--lime);animation:lvwave 3s ease-out infinite;pointer-events:none}
.lv .orb::after{animation-delay:1.5s}
@keyframes lvwave{from{transform:scale(1);opacity:.55}to{transform:scale(1.7);opacity:0}}
.lv .status{display:inline-flex;align-items:center;gap:8px}
.lv .status i{width:7px;height:7px;border-radius:50%;background:var(--lime);animation:lvblink 1.4s ease-in-out infinite}
@keyframes lvblink{50%{opacity:.25}}
.lv h1{margin:0;font:800 30px/1.05 var(--lv-display),ui-sans-serif,system-ui,sans-serif;letter-spacing:-.02em;text-wrap:balance}
.lv .meta{font:500 12px/1.4 var(--lv-mono),ui-monospace,monospace;color:var(--dim)}
.lv .reach{display:flex;flex-direction:column;align-items:center;gap:10px}
.lv .big{font:800 clamp(64px,22vw,96px)/.9 var(--lv-display),ui-sans-serif,sans-serif;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.lv .split{display:flex;gap:18px;font:500 12px/1 var(--lv-mono),ui-monospace,monospace;color:var(--dim)}
.lv .split b{color:var(--fg);font-weight:600}
.lv .pipe{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.lv .stage{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0}
.lv .ring{width:100%;max-width:84px;aspect-ratio:1;position:relative}
.lv .ringsvg{width:100%;height:100%;transform:rotate(-90deg);display:block}
.lv .ring .n{position:absolute;inset:0;display:grid;place-items:center;font:800 22px/1 var(--lv-display),sans-serif;font-variant-numeric:tabular-nums}
.lv .head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:14px}
.lv .seats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.lv .seat{aspect-ratio:1;border-radius:50%;border:1.5px dashed var(--faint)}
.lv .seat.ready{border:0;background:var(--amber);box-shadow:0 0 18px rgba(255,181,71,.35)}
.lv .faces{display:flex;flex-wrap:wrap;gap:12px}
.lv .face{position:relative;width:46px;height:46px}
.lv .face .ringsvg{position:absolute;inset:0}
.lv .face span{position:absolute;inset:5px;border-radius:50%;background:var(--panel);display:grid;place-items:center;font:600 14px/1 var(--lv-display),sans-serif}
.lv .none{font:500 12px/1 var(--lv-mono),monospace;color:var(--faint)}
.lv .feed{display:flex;flex-direction:column}
.lv .row{display:grid;grid-template-columns:8px minmax(0,1fr) auto;gap:12px;align-items:center;padding:11px 0;border-top:1px solid var(--line)}
.lv .row:first-child{border-top:0}
.lv .dot{width:8px;height:8px;border-radius:50%;background:var(--faint)}
.lv .dot.reply{background:var(--lime)} .lv .dot.ready{background:var(--amber)}
.lv .who{font:600 13px/1.2 var(--lv-mono),monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv .who em{font-style:normal;color:var(--dim);font-weight:500}
.lv .ago{font:500 11px/1 var(--lv-mono),monospace;color:var(--faint)}
.lv .picks{display:flex;flex-direction:column;gap:10px}
.lv .pick{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 14px;border-radius:18px;background:var(--panel);border:1px solid var(--line);color:inherit;text-decoration:none;transition:border-color .2s}
.lv .pick:hover{border-color:var(--lime)}
.lv .pav{width:52px;height:52px;border-radius:50%;overflow:hidden;background:var(--lime);display:grid;place-items:center;font:800 20px/1 var(--lv-display),sans-serif;color:var(--on-lime)}
.lv .pav img{width:100%;height:100%;object-fit:cover;display:block}
.lv .pmid{display:flex;flex-direction:column;gap:4px;min-width:0}
.lv .phandle{font:600 15px/1.2 var(--lv-mono),monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv .pmeta{display:flex;align-items:center;gap:6px;font:500 12px/1.2 var(--lv-mono),monospace;color:var(--fg);flex-wrap:wrap}
.lv .flag{width:18px;height:13px;border-radius:2px;object-fit:cover}
.lv .pbase{font:500 11px/1.2 var(--lv-mono),monospace;color:var(--dim)}
.lv .parrow{color:var(--dim);font-size:16px}
.lv .note{text-align:center;font:500 11px/1.5 var(--lv-mono),monospace;color:var(--faint)}
@media (prefers-reduced-motion:reduce){.lv *{animation:none!important;transition:none!important}}
`
