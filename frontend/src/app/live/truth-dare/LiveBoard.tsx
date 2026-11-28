"use client"

/**
 * Public, view-only casting board for Truth & Dare Night (29 Nov 2026). Shows ScoutAI's work
 * live: reach, who is talking to it right now, screening, the creators ready for the client's
 * pick and the seats. No actions. Every class is prefixed lv- so the app's utility classes
 * (Tailwind's `ring`, `border`...) never style it. Founder, 28 Nov 2026.
 */
import { useEffect, useState } from "react"
import { ScoutAvatar } from "@/components/roster/ScoutAvatar"

type Person = { who: string; step: number; of: number; at: string }
type Event = { t: string; kind: string; text: string; who: string }
type Pick = { handle: string; nationality: string | null; iso: string | null; base: string; followers: number | null; avatar: string | null; confirmed?: boolean }
type Data = {
  updated: string; reached: number; whatsapp_sent: number; app_push: number; replied: number; interested: number
  talking: number; ready: number; scout_messages: number; in_progress: Person[]; events: Event[]; shortlist?: Pick[]; closed?: boolean; messages_exchanged?: number
}

const LIME = "#d3ff02", AMBER = "#ffb547", TRACK = "#231e2a"
const fmt = (n: number) => (n || 0).toLocaleString("en-US")
function ago(iso: string, now: number) {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000)
  if (s < 60) return "now"
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  return `${Math.floor(s / 3600)}h ago`
}

function Arc({ frac, color, width }: { frac: number; color: string; width: number }) {
  const r = 50 - width / 2, C = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac || 0))
  return (
    <svg viewBox="0 0 100 100" className="lv-arc" aria-hidden="true">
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
  const picks = d?.shortlist || []
  const confirmed = picks.filter(p => p.confirmed).length
  const closed = !!d?.closed
  const shown = closed ? picks.filter(p => p.confirmed) : picks

  const stages: [string, number, number, string][] = d ? [
    ["Replied", d.replied, d.reached, "#8c8497"],
    ["Interested", d.interested, d.replied, LIME],
    ["Confirmed", confirmed, 15, LIME],
  ] : []

  return (
    <main className={`lv ${fontClass}`}>
      <style>{CSS}</style>
      <div className="lv-wrap">
        <header className="lv-top">
          <div className="lv-orb"><ScoutAvatar size={88} state="working" /></div>
          <h1 className="lv-title">Truth &amp; Dare Night</h1>
          <p className="lv-meta">Al Manhal, Abu Dhabi · Sun 29 Nov · 5pm</p>
          {closed
            ? <div className="lv-now lv-done">✓ Casting complete · <b>{confirmed} creators confirmed</b></div>
            : <div className="lv-now"><i />{d ? <><b>{fmt(d.talking)}</b> talking to ScoutAI right now</> : "Casting live"}</div>}
        </header>

        <section className="lv-reach">
          <span className="lv-label">Creators reached</span>
          <span className="lv-big">{fmt(reached)}</span>
          <span className="lv-split"><span><b>{fmt(d?.whatsapp_sent || 0)}</b> on WhatsApp</span><span><b>{fmt(d?.app_push || 0)}</b> in the app</span></span>
          {d?.messages_exchanged ? <span className="lv-msgs"><b>{fmt(d.messages_exchanged)}</b> messages exchanged</span> : null}
        </section>

        <section className="lv-stages">
          {stages.map(([label, n, of, color]) => (
            <div className="lv-stage" key={label}>
              <div className="lv-dial"><Arc frac={of ? n / of : 0} color={color} width={7} /><span className="lv-dialn">{fmt(n)}</span></div>
              <span className="lv-label">{label}</span>
            </div>
          ))}
        </section>

        <section className="lv-block">
          <div className="lv-head"><span className="lv-label">{closed ? "Confirmed for the night" : "Ready for your pick"}</span><span className="lv-count">{closed ? confirmed : `${confirmed} confirmed · ${picks.length - confirmed} to pick`}</span></div>
          <div className="lv-picks">
            {shown.map(p => (
              <a className="lv-pick" key={p.handle} href={`https://www.instagram.com/${encodeURIComponent(p.handle)}/`} target="_blank" rel="noopener noreferrer">
                <span className="lv-pav">
                  {p.avatar && p.avatar.startsWith("https://")
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={p.avatar} alt="" />
                    : <span>{(p.handle[0] || "•").toUpperCase()}</span>}
                </span>
                <span className="lv-pmid">
                  <span className="lv-phandle">@{p.handle}</span>
                  <span className="lv-pmeta">
                    {p.iso && /^[a-z]{2}$/.test(p.iso) && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="lv-flag" src={`https://flagcdn.com/w40/${p.iso}.png`} alt="" />
                    )}
                    <span>{p.nationality || "Nationality pending"}</span>
                    {p.followers ? <span className="lv-dim">{fmt(p.followers)} followers</span> : null}
                  </span>
                </span>
                {p.confirmed ? <span className="lv-tag">Confirmed</span> : <span className="lv-go" aria-hidden="true">↗</span>}
              </a>
            ))}
            {d && !picks.length && <p className="lv-empty">Screened creators appear here.</p>}
          </div>
        </section>

        {!closed && <section className="lv-block">
          <div className="lv-head"><span className="lv-label">Talking to ScoutAI</span><span className="lv-count">{d?.talking || 0}</span></div>
          <div className="lv-faces">
            {(d?.in_progress || []).map((p, i) => (
              <div className="lv-face" key={`${p.who}-${i}`} title={p.who}>
                <Arc frac={p.step / p.of} color={LIME} width={7} />
                <span>{(p.who.replace("@", "")[0] || "•").toUpperCase()}</span>
              </div>
            ))}
          </div>
        </section>}

        <section className="lv-block">
          <div className="lv-head"><span className="lv-label">Seats</span><span className="lv-count">{confirmed} / 15 locked</span></div>
          <div className="lv-seats">
            {Array.from({ length: 15 }).map((_, i) => <span key={i} className={`lv-seat${i < confirmed ? " lv-lock" : i < picks.length ? " lv-on" : ""}`} />)}
          </div>
        </section>

        {!closed && <section className="lv-block">
          <div className="lv-head"><span className="lv-label">Live</span><span className="lv-dim lv-small">{d ? `${fmt(d.scout_messages)} ScoutAI replies` : ""}</span></div>
          <div className="lv-feed">
            {(d?.events || []).filter(e => e.kind === "reply" || e.kind === "ready").slice(0, 6).map((e, i) => (
              <div className="lv-ev" key={`${e.t}-${i}`}>
                <i className={e.kind === "ready" ? "lv-amber" : ""} />
                <span className="lv-evtext"><b>{e.who}</b> {e.kind === "ready" ? "passed every check" : "is interested"}</span>
                <span className="lv-dim lv-small">{ago(e.t, now)}</span>
              </div>
            ))}
          </div>
        </section>}

        <p className="lv-foot">{closed ? "See you at Blackout, Al Manhal, Sunday 29 Nov from 5pm." : "Every creator is confirmed personally by the Following team."}</p>
      </div>
    </main>
  )
}

const CSS = `
.lv{--ink:#0b090e;--panel:#141118;--line:#221d28;--fg:#f4f1f7;--dim:#8c8497;--faint:#4a4352;--lime:${LIME};--on-lime:#0f1206;--amber:${AMBER};
  min-height:100vh;background:var(--ink);color:var(--fg);font-family:var(--lv-display),ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased;color-scheme:dark}
.lv *{box-sizing:border-box}
.lv-wrap{max-width:460px;margin:0 auto;padding:56px max(24px,env(safe-area-inset-right,0px)) 72px max(24px,env(safe-area-inset-left,0px));display:flex;flex-direction:column;gap:64px}
.lv-label{font:500 11px/1 var(--lv-mono),ui-monospace,Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--dim)}
.lv-dim{color:var(--dim)} .lv-small{font:500 12px/1 var(--lv-mono),ui-monospace,monospace}
.lv-top{display:flex;flex-direction:column;align-items:center;text-align:center}
.lv-orb{position:relative;width:108px;height:108px;border-radius:50%;background:var(--lime);display:grid;place-items:center;margin-bottom:28px}
.lv-orb::after{content:"";position:absolute;inset:-10px;border-radius:50%;border:1px solid rgba(211,255,2,.35);animation:lvpulse 2.6s ease-out infinite;pointer-events:none}
@keyframes lvpulse{from{transform:scale(.94);opacity:.9}to{transform:scale(1.22);opacity:0}}
.lv-title{margin:0;font:800 34px/1.05 var(--lv-display),ui-sans-serif,sans-serif;letter-spacing:-.025em;text-wrap:balance}
.lv-meta{margin:12px 0 0;font:500 13px/1.4 var(--lv-display),sans-serif;color:var(--dim)}
.lv-now{margin-top:24px;display:inline-flex;align-items:center;gap:10px;padding:10px 16px;border-radius:999px;background:var(--panel);font:600 14px/1 var(--lv-display),sans-serif;color:var(--fg)}
.lv-now.lv-done{background:var(--lime);color:var(--on-lime)}
.lv-now.lv-done b{color:var(--on-lime)}
.lv-now b{color:var(--lime);font-weight:800}
.lv-now i{width:8px;height:8px;border-radius:50%;background:var(--lime);animation:lvblink 1.2s ease-in-out infinite}
@keyframes lvblink{50%{opacity:.2}}
.lv-reach{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}
.lv-big{font:800 clamp(72px,24vw,104px)/.85 var(--lv-display),ui-sans-serif,sans-serif;letter-spacing:-.045em;font-variant-numeric:tabular-nums}
.lv-split{display:flex;gap:20px;font:500 13px/1 var(--lv-display),sans-serif;color:var(--dim)}
.lv-msgs{margin-top:10px;padding:10px 16px;border-radius:999px;background:var(--panel);font:600 14px/1 var(--lv-display),sans-serif;color:var(--dim)}
.lv-msgs b{color:var(--lime);font-weight:800}
.lv-split b{color:var(--fg);font-weight:600}
.lv-stages{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.lv-stage{display:flex;flex-direction:column;align-items:center;gap:14px;min-width:0}
.lv-dial{position:relative;width:100%;max-width:96px;aspect-ratio:1}
.lv-arc{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);display:block;overflow:visible}
.lv-dialn{position:absolute;inset:0;display:grid;place-items:center;font:800 26px/1 var(--lv-display),sans-serif;font-variant-numeric:tabular-nums}
.lv-block{display:flex;flex-direction:column;gap:20px}
.lv-head{display:flex;justify-content:space-between;align-items:center;gap:12px}
.lv-count{font:700 15px/1 var(--lv-display),sans-serif;color:var(--fg);font-variant-numeric:tabular-nums}
.lv-picks{display:flex;flex-direction:column;gap:12px}
.lv-pick{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:16px;align-items:center;padding:16px 18px;border-radius:22px;background:var(--panel);color:inherit;text-decoration:none;transition:background .2s}
.lv-pick:hover{background:#1b1720}
.lv-pav{width:56px;height:56px;border-radius:50%;overflow:hidden;background:var(--lime);display:grid;place-items:center;font:800 20px/1 var(--lv-display),sans-serif;color:var(--on-lime)}
.lv-pav img{width:100%;height:100%;object-fit:cover;display:block}
.lv-pmid{display:flex;flex-direction:column;gap:8px;min-width:0}
.lv-phandle{font:700 16px/1.15 var(--lv-display),sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv-pmeta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:500 13px/1.2 var(--lv-display),sans-serif}
.lv-flag{width:20px;height:14px;border-radius:3px;object-fit:cover;display:block}
.lv-go{color:var(--faint);font-size:18px}
.lv-empty{margin:0;color:var(--faint);font:500 13px/1.4 var(--lv-display),sans-serif}
.lv-faces{display:flex;flex-wrap:wrap;gap:14px}
.lv-face{position:relative;width:48px;height:48px}
.lv-face span{position:absolute;inset:6px;border-radius:50%;background:var(--panel);display:grid;place-items:center;font:700 14px/1 var(--lv-display),sans-serif}
.lv-seats{display:grid;grid-template-columns:repeat(5,28px);justify-content:space-between;row-gap:18px}
.lv-seat{width:28px;height:28px;border-radius:50%;border:1.5px dashed var(--faint)}
.lv-seat.lv-lock{border:0;background:var(--lime);box-shadow:0 0 18px rgba(211,255,2,.4)}
.lv-tag{font:700 11px/1 var(--lv-display),sans-serif;padding:7px 10px;border-radius:999px;background:var(--lime);color:var(--on-lime);white-space:nowrap}
.lv-seat.lv-on{border:0;background:var(--amber);box-shadow:0 0 16px rgba(255,181,71,.35)}
.lv-feed{display:flex;flex-direction:column;gap:18px}
.lv-ev{display:grid;grid-template-columns:8px minmax(0,1fr) auto;gap:14px;align-items:center}
.lv-ev i{width:8px;height:8px;border-radius:50%;background:var(--lime)}
.lv-ev i.lv-amber{background:var(--amber)}
.lv-evtext{font:500 14px/1.3 var(--lv-display),sans-serif;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv-evtext b{color:var(--fg);font-weight:600}
.lv-foot{margin:0;text-align:center;font:500 12px/1.5 var(--lv-display),sans-serif;color:var(--faint)}
@media (prefers-reduced-motion:reduce){.lv *,.lv *::after{animation:none!important;transition:none!important}}
`
