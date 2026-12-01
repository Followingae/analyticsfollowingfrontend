import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { MarginBar } from './margin-bar'

export default defineStories({
  id: 'domain/pricing/margin-bar', layer: 'domain', covers: ['03:margin-bar'],
  waived: {
    loading: 'A margin is drawn from two amounts that were read. While they are read the row draws its skeleton.',
    arabic: 'It draws a track and a percentage, and no words a person wrote.',
  },
  stories: {
    default: { roles: ['founder'], render: () => <MarginBar cost={200_000} sell={300_000} target={35} band="micro" /> },
    'below-target': { roles: ['founder'], render: () => <MarginBar cost={200_000} sell={250_000} target={35} band="micro" /> },
    'below-cost': { roles: ['founder'], render: () => <MarginBar cost={200_000} sell={150_000} target={35} form="large" /> },
    'long-name': { roles: ['founder'], render: () => <MarginBar cost={100} sell={NINE_DIGITS * 100} target={35} form="number" /> },
    'no-data': { roles: ['founder'], render: () => <MarginBar cost={200_000} sell={null} target={35} /> },
    'by-role': { roles: ['founder', 'cofounder', 'ceo', 'talent', 'account', 'sales'], render: () => <MarginBar cost={200_000} sell={300_000} target={35} form="large" /> },
  },
})
