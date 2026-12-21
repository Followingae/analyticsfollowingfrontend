'use client'

import { LayoutGrid, Plus, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Content, Studio, Tile } from '@/services/marketingApi'

import { IconBtn, SELECT } from './kit'

const SCREEN: Record<string, string> = { 'screen-rivals': 'rivals', 'screen-report': 'week', 'screen-planner': 'calendar', 'screen-match': 'match' }
const blank: Tile = { show: 'icon', title: 'Write a title', line: '', big: '', img: 'friends', icon: 'sparkles', bars: [], tone: '' }

/** Turn what the email already says into tiles, in place of the long column of pictures. */
export const asTiles = (c: Content): Partial<Content> => {
  const cards = c.sec.includes('cards')
  const tiles: Tile[] = c.tiles?.length ? c.tiles
    : cards && c.cards.length ? c.cards.map((x) => ({ ...blank, show: SCREEN[x[0]] || 'photo', img: x[0].startsWith('screen-') ? 'friends' : x[0], title: x[1], line: x[2] }))
      : c.points.length ? c.points.map((p) => ({ ...blank, icon: p[0], title: p[1], line: p[2] })) : [blank, blank, blank]
  const sec = c.sec.filter((s) => s !== 'tiles'), at = cards ? sec.indexOf('cards') : sec.findIndex((s) => ['button', 'note', 'sign'].includes(s))
  return { tiles, sec: at < 0 ? [...sec, 'tiles'] : [...sec.slice(0, at), 'tiles', ...sec.slice(cards ? at + 1 : at)] }
}

/** What each tile shows. Its words are changed by clicking them in the email. */
export function Tiles({ kit, c, change }: { kit: Studio; c: Content; change: (x: Partial<Content>) => void }) {
  const set = (i: number, x: Partial<Tile>) => change({ tiles: c.tiles.map((t, j) => j === i ? { ...t, ...x } : t) })
  const show = (i: number, s: string) => {
    const t = c.tiles[i]
    set(i, { show: s, ...(s === 'number' && !t.big ? { big: '25' } : {}), ...(s === 'bars' && t.bars.length < 2 ? { bars: [['First', 3, '3'], ['Second', 6, '6']] as Tile['bars'] } : {}),
      ...(s.startsWith('data-') ? { title: '', line: '' } : !t.title ? { title: 'Write a title' } : {}) })
  }
  const bar = (i: number, k: number, name: string, v: string) => set(i, { bars: c.tiles[i].bars.map((b, j) => j === k ? [name, parseFloat(v.replace(/[^0-9.]/g, '')) || 0, v] : b) as Tile['bars'] })
  return (
    <div className="grid gap-3">
      <div><Button size="sm" variant="outline" onClick={() => change({ tiles_mix: ((c.tiles_mix || 0) + 1) % 12 })}><LayoutGrid className="size-4" />Try another arrangement</Button></div>
      <ul className="grid gap-3">{c.tiles.map((t, i) => (
        <li key={i} className="grid gap-2 rounded-xl bg-muted/60 p-3 text-sm">
          <div className="flex items-center gap-1"><span className="min-w-0 flex-1 truncate font-medium">{t.title || kit.tiles[t.show]}</span>
            {c.tiles.length > 1 && <IconBtn label={`Remove tile ${i + 1}`} onClick={() => change({ tiles: c.tiles.filter((_, j) => j !== i) })}><X /></IconBtn>}</div>
          <select className={SELECT} aria-label={`Tile ${i + 1} shows`} value={t.show} onChange={(e) => show(i, e.target.value)}>{Object.entries(kit.tiles).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          {t.show === 'photo' && <select className={SELECT} aria-label={`Photograph in tile ${i + 1}`} value={t.img} onChange={(e) => set(i, { img: e.target.value })}>{kit.pictures.filter((p) => !p.key.startsWith('screen-')).map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}</select>}
          {t.show === 'icon' && <select className={SELECT} aria-label={`Icon in tile ${i + 1}`} value={t.icon} onChange={(e) => set(i, { icon: e.target.value })}>{kit.icons.map((k) => <option key={k} value={k}>{k.replace(/-/g, ' ')}</option>)}</select>}
          {t.show === 'bars' && t.bars.map((b, k) => <div key={k} className="flex items-center gap-2"><Input aria-label={`Name of bar ${k + 1}`} maxLength={24} value={b[0]} onChange={(e) => bar(i, k, e.target.value, b[2])} /><Input aria-label={`Number of bar ${k + 1}`} maxLength={10} className="w-24" value={b[2]} onChange={(e) => bar(i, k, b[0], e.target.value)} />
            {t.bars.length > 2 && <IconBtn label={`Remove bar ${k + 1}`} onClick={() => set(i, { bars: t.bars.filter((_, j) => j !== k) })}><X /></IconBtn>}</div>)}
          {t.show === 'bars' && t.bars.length < 5 && <div><Button size="sm" variant="ghost" onClick={() => set(i, { bars: [...t.bars, ['Next', 4, '4']] })}><Plus className="size-3.5" />Add a bar</Button></div>}
          {t.show !== 'photo' && <select className={SELECT} aria-label={`Colour of tile ${i + 1}`} value={t.tone} onChange={(e) => set(i, { tone: e.target.value })}><option value="">Colour picked for you</option><option value="sand">Light</option><option value="ink">Black</option><option value="lime">Lime</option></select>}
        </li>))}</ul>
      {c.tiles.length < 6 && <div><Button size="sm" variant="ghost" onClick={() => change({ tiles: [...c.tiles, blank] })}><Plus className="size-3.5" />Add a tile</Button></div>}
    </div>
  )
}
