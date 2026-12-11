/**
 * Pictures for the shader pieces, drawn on a canvas from real data: planner drafts for the
 * card-carousel, creator cards for the booster-pack, the brief page for the stamp-page.
 * Data URLs, so WebGL never meets a cross-origin image.
 */
import type { Brief, MatchResult, PlanItem } from '@/services/ssApi'
import { TONE_HEX } from './catalogue'

/** Light and dark sets: the cards follow the app theme like everything else. */
const PAL = {
  light: { paper: '#ffffff', ink: '#0d0f12', ink2: '#3a3f47', mute: '#6b7078', stage: '#f6f6f3', line: '#e8e8e4', onInk: '#ffffff' },
  dark: { paper: '#1c1c1c', ink: '#f2f3ee', ink2: '#c9cbc4', mute: '#9c9f97', stage: '#262626', line: '#333333', onInk: '#0d0f12' },
}

const FONT = 'Inter, "Inter Tight", system-ui, sans-serif'

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return [c, c.getContext('2d')!] as const
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines: number) {
  const words = text.split(/\s+/)
  let line = ''
  let n = 0
  for (let i = 0; i < words.length; i++) {
    const t = line ? `${line} ${words[i]}` : words[i]
    if (ctx.measureText(t).width > maxW && line) {
      n++
      if (n === maxLines) { ctx.fillText(`${line.replace(/[.,;:]$/, '')}...`, x, y); return y + lh }
      ctx.fillText(line, x, y); y += lh; line = words[i]
    } else line = t
  }
  if (line) { ctx.fillText(line, x, y); y += lh }
  return y
}

export function planCardImage(item: PlanItem, dark = false): string {
  const P = PAL[dark ? 'dark' : 'light']
  const [c, ctx] = canvas(1024, 1280)
  const [ink, tint] = TONE_HEX[dark ? 'dark' : 'light'][item.type]
  ctx.fillStyle = tint; ctx.fillRect(0, 0, 1024, 1280)
  // type pill
  ctx.font = `700 40px ${FONT}`
  const label = item.type.toUpperCase()
  const w = ctx.measureText(label).width + 64
  ctx.fillStyle = ink; rr(ctx, 72, 72, w, 76, 38); ctx.fill()
  ctx.fillStyle = P.onInk; ctx.fillText(label, 104, 124)
  // date
  const d = new Date(`${item.date}T12:00:00`)
  ctx.fillStyle = P.ink2; ctx.font = `600 40px ${FONT}`
  ctx.fillText(`${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}${item.time ? `, ${item.time}` : ''}`, 72, 236)
  // title
  ctx.fillStyle = P.ink; ctx.font = `800 104px ${FONT}`
  let y = wrap(ctx, item.title, 72, 420, 880, 112, 4)
  // why
  if (item.why) {
    ctx.fillStyle = P.paper; rr(ctx, 56, Math.max(y + 20, 900), 912, 300, 40); ctx.fill()
    ctx.fillStyle = P.ink; ctx.font = `700 36px ${FONT}`; ctx.fillText('Why this post', 100, Math.max(y + 20, 900) + 76)
    ctx.fillStyle = P.ink2; ctx.font = `500 36px ${FONT}`
    wrap(ctx, item.why, 100, Math.max(y + 20, 900) + 136, 830, 48, 3)
  }
  return c.toDataURL('image/jpeg', 0.86)
}

function loadImage(src?: string | null): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null)
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
    setTimeout(() => resolve(null), 4000)
  })
}

export async function creatorCardImage(m: MatchResult, rank: number, dark = false): Promise<string> {
  const [c, ctx] = canvas(744, 1040)
  const best = rank === 0
  // The best match is a lime card in both themes; ink on lime stays ink.
  const P = best ? PAL.light : PAL[dark ? 'dark' : 'light']
  ctx.fillStyle = best ? '#d7f25c' : P.paper; ctx.fillRect(0, 0, 744, 1040)
  const img = await loadImage(m.avatar)
  ctx.save(); rr(ctx, 48, 48, 648, 600, 36); ctx.clip()
  ctx.fillStyle = P.stage; ctx.fillRect(48, 48, 648, 600)
  let drawn = false
  if (img) {
    try {
      const s = Math.max(648 / img.width, 600 / img.height)
      ctx.drawImage(img, 48 + (648 - img.width * s) / 2, 48 + (600 - img.height * s) / 2, img.width * s, img.height * s)
      c.toDataURL() // throws if tainted
      drawn = true
    } catch { drawn = false }
  }
  if (!drawn) {
    ctx.fillStyle = P.line; ctx.fillRect(48, 48, 648, 600)
    ctx.fillStyle = P.mute; ctx.font = `800 220px ${FONT}`; ctx.textAlign = 'center'
    ctx.fillText((m.username || '?').slice(0, 1).toUpperCase(), 372, 430); ctx.textAlign = 'left'
  }
  ctx.restore()
  ctx.fillStyle = P.ink; rr(ctx, 72, 584, 200, 76, 38); ctx.fill()
  ctx.fillStyle = P.onInk; ctx.font = `800 40px ${FONT}`; ctx.fillText(`${Math.round(m.score)}%`, 104, 636)
  ctx.fillStyle = P.ink; ctx.font = `800 58px ${FONT}`
  ctx.fillText(`@${m.username}`.slice(0, 20), 56, 740)
  ctx.fillStyle = P.ink2; ctx.font = `600 34px ${FONT}`
  const f = m.followers != null ? Intl.NumberFormat('en', { notation: 'compact' }).format(m.followers) : ''
  ctx.fillText([m.niche, m.location, f].filter(Boolean).join(', '), 56, 800)
  ctx.font = `500 30px ${FONT}`
  let y = 870
  for (const r of m.reasons.slice(0, 2)) { y = wrap(ctx, `· ${r}`, 56, y, 640, 40, 2) }
  ctx.fillStyle = P.ink; ctx.font = `700 28px ${FONT}`
  ctx.fillText(best ? 'BEST MATCH' : 'STRONG MATCH', 56, 1000)
  return c.toDataURL('image/jpeg', 0.88)
}

export function briefPageImage(b: Brief): string {
  const W = 1240, H = 1754
  const [c, ctx] = canvas(W, H)
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#d7f25c'; ctx.fillRect(0, 0, W, 18)
  ctx.fillStyle = '#6b7078'; ctx.font = `700 30px ${FONT}`; ctx.fillText('FOLLOWING  ·  CAMPAIGN BRIEF', 96, 130)
  ctx.fillStyle = '#0d0f12'; ctx.font = `800 76px ${FONT}`
  let y = wrap(ctx, b.title, 96, 230, 1040, 84, 2) + 20
  const sec = (h: string, body: string | string[] | null | undefined) => {
    if (!body || (Array.isArray(body) && !body.length)) return
    if (y > H - 220) return
    ctx.fillStyle = '#6b7078'; ctx.font = `700 26px ${FONT}`; ctx.fillText(h.toUpperCase(), 96, y); y += 46
    ctx.fillStyle = '#0d0f12'; ctx.font = `500 34px ${FONT}`
    if (Array.isArray(body)) for (const line of body) y = wrap(ctx, `·  ${line}`, 96, y, 1040, 46, 2)
    else y = wrap(ctx, body, 96, y, 1040, 46, 4)
    y += 30
    ctx.fillStyle = '#e8e8e4'; ctx.fillRect(96, y - 18, 1048, 2); y += 22
  }
  sec('Objective', b.objective)
  sec('Audience', b.audience)
  sec('Key messages', b.key_messages || null)
  sec('Deliverables', (b.deliverables || []).map((d) => `${d.count} x ${d.type}`))
  sec('Creators', (b.creators_list || []).map((c2) => `@${c2.username}`).slice(0, 6))
  sec('Timeline', b.timeline)
  sec('Budget', b.budget_band)
  sec('Do', b.dos || null)
  sec("Don't", b.donts || null)
  ctx.fillStyle = '#6b7078'; ctx.font = `500 24px ${FONT}`; ctx.fillText('Drafted by Following from your report and plan.', 96, H - 90)
  return c.toDataURL('image/jpeg', 0.9)
}
