import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { clientSummary } from '@/platform/kit/fixtures/domain'
import { ClientTile, ClientTileSkeleton } from './client-tile'

export default defineStories({
  id: 'domain/sell/client-tile', layer: 'domain', covers: ['03:client-tile'],
  density: true,
  surfaces: ['review'],
  stories: {
    default: { roles: ['founder', 'account', 'talent'], render: () => <ClientTile client={clientSummary(0)} href="/work/clients/client_brand_co" /> },
    row: { width: 'fill', roles: ['account'], render: () => <ClientTile client={clientSummary(1)} form="row" href="/work/clients/client_brand_co" menu={<span>Menu</span>} /> },
    mark: { render: () => <ClientTile client={clientSummary(0)} form="mark" href={null} /> },
    prospect: { render: () => <ClientTile client={clientSummary(2, { state: 'prospect', live: null, proposalsOut: null, asksOpen: null, now: null })} href="/work/clients/client_brand_co" /> },
    loading: { render: () => <ClientTileSkeleton count={1} /> },
    'long-name': { render: () => <ClientTile client={clientSummary(0, { name: LONG_NAME, now: { line: LONG_NAME, tone: 'warn', mine: true }, live: NINE_DIGITS, unpaidCents: NINE_DIGITS * 100, unread: NINE_DIGITS })} href={null} /> },
    arabic: { render: () => <ClientTile client={clientSummary(0, { name: ARABIC_NAME, now: { line: ARABIC_LINE, tone: 'neutral', mine: false } })} href={null} /> },
    'no-data': { render: () => <ClientTile client={clientSummary(0, { logo: null, state: null, manager: null, now: null, live: null, proposalsOut: null, asksOpen: null, unpaidCents: null, lastTouch: null, unread: null })} href={null} /> },
    'by-role': { roles: ['founder', 'cofounder', 'account', 'talent'], render: () => <ClientTile client={clientSummary(0, { unpaidCents: 1_200_000 })} href={null} /> },
  },
})
