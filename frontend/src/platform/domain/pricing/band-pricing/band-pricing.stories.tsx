import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { BAND_CREATORS, teamBrief } from '@/platform/kit/fixtures/domain'
import { BandPricing } from './band-pricing'

export default defineStories({
  id: 'domain/pricing/band-pricing', layer: 'domain', covers: ['03:band-pricing'],
  stories: {
    default: { width: 'fill', roles: ['founder'], render: () => <BandPricing creators={BAND_CREATORS} targets={{ nano: 35, micro: 35, macro: 40 }} mode="sell" deliverables={['reel', 'story']} onApply={async () => 'done'} outcome={null} onClose={() => undefined} /> },
    cost: { width: 'fill', roles: ['talent'], render: () => <BandPricing creators={BAND_CREATORS} targets={{}} mode="cost" deliverables={['reel']} onApply={async () => 'submitted'} outcome={null} onClose={() => undefined} /> },
    loading: { width: 'fill', roles: ['founder'], render: () => <BandPricing creators={BAND_CREATORS} targets={{ micro: 35 }} mode="sell" deliverables={['reel']} onApply={async () => 'busy'} outcome={null} progress={{ done: 8, of: 12 }} onClose={() => undefined} /> },
    partial: { width: 'fill', roles: ['founder'], render: () => <BandPricing creators={BAND_CREATORS} targets={{ micro: 35 }} mode="sell" deliverables={['reel']} onApply={async () => 'done'} outcome={{ priced: 12, skipped: 2, forApproval: 1, failed: [{ id: 'creator_3', name: 'Noura Saeed', why: 'Somebody else changed this price.' }] }} onClose={() => undefined} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <BandPricing creators={[{ creator: teamBrief(0, { name: LONG_NAME, followers: NINE_DIGITS }), band: 'mega', costs: { reel: NINE_DIGITS * 100 } }]} targets={{ mega: 45 }} mode="sell" deliverables={['reel']} onApply={async () => 'done'} outcome={{ priced: NINE_DIGITS, skipped: NINE_DIGITS, forApproval: NINE_DIGITS, failed: [] }} onClose={() => undefined} /> },
    arabic: { width: 'fill', roles: ['founder'], render: () => <BandPricing creators={[{ creator: teamBrief(0, { name: ARABIC_NAME }), band: 'micro', costs: { reel: 200_000 } }]} targets={{ micro: 35 }} mode="sell" deliverables={['reel']} onApply={async () => 'done'} outcome={null} onClose={() => undefined} /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <BandPricing creators={[{ creator: teamBrief(0), band: null }]} targets={{}} mode="sell" deliverables={['reel']} onApply={async () => 'not-done'} outcome={null} onClose={() => undefined} /> },
    'by-role': { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <BandPricing creators={BAND_CREATORS} targets={{ micro: 35 }} mode="sell" deliverables={['reel']} onApply={async () => 'done'} outcome={null} onClose={() => undefined} /> },
  },
})
