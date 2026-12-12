'use client'

/**
 * CreatorCta: the one big ask in the middle of a module page. A MetalForge aurora border around a
 * dark stage; on the left the strongest finding as a promise, the creators who can deliver it and one
 * MetalForge button; on the right their own posts dissolving into each other (MetalForge darkroom).
 * The shortlist opens in place underneath; nothing pops out from the side.
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { sellApi, FX_SHORTLIST, type Finding } from '@/services/ssSell'
import { compactNum, dirhams } from '@/services/ssApi'
import { AuroraBorder } from '../mf'
import { Avatar } from '../ui'
import { ShortlistSheet } from './ShortlistSheet'

const pct = (t: string) => t.match(/[+-]?\d+(?:\.\d+)?%/)?.[0]?.replace(/^\+/, '') ?? null

export function CreatorCta({ finding, review }: { finding: Finding; review?: boolean }) {
  const [open, setOpen] = React.useState(false)
  const need = { need: finding.action.need, niche: finding.action.niche, country: finding.action.country, formats: finding.action.formats }
  const q = useQuery({
    queryKey: ['ss', 'shortlist', need.need, need.niche, need.country, (need.formats || []).join(',')],
    queryFn: () => sellApi.shortlist(need),  staleTime: 10 * 60_000, retry: 0,
  })
  const creators = (q.data?.creators?.length ? q.data.creators : review ? FX_SHORTLIST.creators : []) || []
  const prices = creators.map((c) => c.price_from_aed_cents).filter((v): v is number => v != null)
  const n = pct(finding.title)

  return (
    <section className="grid gap-4" aria-label="Creators for your next step">
      <AuroraBorder strong radius={42} className="w-full">
        <div className="flex min-h-[84px] items-center gap-4 rounded-full bg-[var(--bg)] py-3 pl-3 pr-3 sm:gap-5">
          <div className="flex shrink-0 -space-x-3 pl-1">
            {creators.length
              ? creators.slice(0, 4).map((c) => <span key={c.profile_id} className="rounded-full ring-2 ring-[var(--bg)]"><Avatar src={c.avatar_url} name={c.name || c.handle} size={44} /></span>)
              : <span className="grid size-11 place-items-center rounded-full bg-[#d7f25c] text-[#0d0f12]"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2" /></svg></span>}
          </div>
          <p className="m-0 min-w-0 flex-1 truncate text-[17px] font-bold">
            {finding.action.label.replace(/^Get creators/i, 'Creators')}
            {n && <span className="ml-2 align-middle text-[14px] font-extrabold text-[var(--mute)]">+{n}</span>}
          </p>
          <button type="button" onClick={() => setOpen((v) => !v)}
            className="h-12 shrink-0 whitespace-nowrap rounded-full bg-[var(--ink)] px-6 text-[15px] font-bold text-[var(--bg)] transition-transform hover:scale-[1.03] active:scale-[0.98]">
            {open ? 'Hide' : creators.length ? `See ${creators.length} with prices` : 'Get creators'}
          </button>
        </div>
      </AuroraBorder>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
            <ShortlistSheet open onOpenChange={setOpen} findingId={finding.id} need={need} prefill={creators.length ? { creators, reason: q.data?.reason ?? FX_SHORTLIST.reason, state: 'ready' } : undefined} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
