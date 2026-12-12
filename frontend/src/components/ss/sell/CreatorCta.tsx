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
import { ActionButton, AuroraBorder } from '../mf'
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
      <AuroraBorder radius={32} className="w-full">
        <div className="grid items-center gap-8 overflow-hidden rounded-[32px] bg-[#0d0f12] p-7 text-white sm:p-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="grid content-center gap-6">
            {n && <span className="w-fit rounded-full bg-[#d7f25c] px-3 py-1 text-[13px] font-bold text-[#0d0f12]">+{n} on your own posts</span>}
            <h2 className="disp text-[32px] font-extrabold leading-[1.05] sm:text-[44px]">{finding.action.label.replace(/^Get creators/i, 'Creators')}, ready to book.</h2>
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {creators.slice(0, 5).map((c) => <span key={c.profile_id} className="rounded-full ring-2 ring-[#0d0f12]"><Avatar src={c.avatar_url} name={c.name || c.handle} size={44} /></span>)}
              </div>
              <span className="text-[14px] font-semibold text-white/70">
                {!creators.length ? (q.isLoading ? 'Matching creators' : 'Our team hand-picks them for you') : `${creators.length} matched${prices.length ? `, from ${dirhams(Math.min(...prices))}` : ''}`}
              </span>
            </div>
            <div className="w-fit whitespace-nowrap">
              <ActionButton tone="lime" label={open ? 'Hide creators' : 'See creators and prices'} busyLabel="Opening" doneLabel="Ready" resetAfter={1} onAction={() => setOpen((v) => !v)} />
            </div>
          </div>
          {creators.length > 0 && <div className="relative hidden h-[300px] lg:block" aria-hidden>
            {creators.slice(0, 3).map((c, i) => {
              const bg = c.sample_posts[0]?.thumb
              const rot = [-8, 0, 8][i]; const x = [-150, 0, 150][i]
              return (
                <motion.div key={c.profile_id} initial={{ opacity: 0, y: 30, rotate: 0, x: 0 }} whileInView={{ opacity: 1, y: i === 1 ? -14 : 0, rotate: rot, x }}
                  whileHover={{ y: -30, rotate: 0, zIndex: 5 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 220, damping: 22, delay: 0.08 * i }}
                  className="absolute left-1/2 top-1/2 -ml-[95px] -mt-[130px] flex h-[260px] w-[190px] flex-col justify-end overflow-hidden rounded-[24px] bg-[#1d2026] p-4 shadow-2xl ring-1 ring-white/10"
                  style={{ zIndex: i === 1 ? 3 : 1, backgroundImage: bg ? `linear-gradient(to top, rgba(0,0,0,.85), rgba(0,0,0,.05) 60%), url(${bg})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                  <Avatar src={c.avatar_url} name={c.name || c.handle} size={40} />
                  <b className="mt-2 truncate text-[15px]">{c.name || c.handle}</b>
                  <span className="text-[12px] font-semibold text-white/65">{compactNum(c.followers)} followers{c.engagement_rate != null ? ` · ${c.engagement_rate}%` : ''}</span>
                  <span className="mt-2 w-fit rounded-full bg-white/12 px-2.5 py-1 text-[12px] font-bold">{c.price_from_aed_cents != null ? `From ${dirhams(c.price_from_aed_cents)}` : 'Price on request'}</span>
                </motion.div>
              )
            })}
          </div>}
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
