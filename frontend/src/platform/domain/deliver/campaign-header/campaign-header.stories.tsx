import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, failed, LONG_NAME, NINE_DIGITS, ready, ref, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { campaignHead } from '@/platform/kit/fixtures/domain'
import type { CampaignHead } from './campaign-header.types'
import { CampaignHeader, CampaignHeaderSkeleton } from './campaign-header'

export default defineStories({
  id: 'domain/deliver/campaign-header', layer: 'domain', covers: ['03:campaign-header'],
  waived: {
    'by-role': 'Every role of the team reads the same head. It holds no amount: the Money tab under it is the Record\'s, shown by role.',
  },
  stories: {
    default: { width: 'fill', render: () => <CampaignHeader read={ready(campaignHead())} compact={false} chip={<span>Delivering</span>} next={<span>Send guides</span>} more={<span>More</span>} /> },
    compact: { width: 'fill', render: () => <CampaignHeader read={ready(campaignHead())} compact chip={<span>Delivering</span>} next={<span>Send guides</span>} more={null} /> },
    app: { width: 'fill', render: () => <CampaignHeader read={ready(campaignHead({ app: { merchant: ref('merchant', 'Brand Co Cafe'), type: 'in_person', seats: 10, filled: 7 } }))} compact={false} chip={<span>Live</span>} next={null} more={null} /> },
    loading: { width: 'fill', render: () => <CampaignHeaderSkeleton /> },
    failed: { width: 'fill', render: () => <CampaignHeader read={failed<CampaignHead>()} compact={false} chip={null} next={null} more={null} /> },
    'long-name': { width: 'fill', render: () => <CampaignHeader read={ready(campaignHead({ campaign: { ...SUMMER_LAUNCH, name: LONG_NAME }, client: { ...BRAND_CO, name: LONG_NAME }, booked: NINE_DIGITS, contentIn: NINE_DIGITS, contentOf: NINE_DIGITS, late: NINE_DIGITS }))} compact={false} chip={null} next={null} more={null} /> },
    arabic: { width: 'fill', render: () => <CampaignHeader read={ready(campaignHead({ campaign: { ...SUMMER_LAUNCH, name: ARABIC_NAME } }))} compact={false} chip={null} next={null} more={null} /> },
    'no-data': { width: 'fill', render: () => <CampaignHeader read={ready(campaignHead({ proposal: null, starts: null, ends: null, owners: [], booked: null, contentIn: null, contentOf: null, posted: null, late: null, closed: true }))} compact={false} chip={null} next={null} more={null} /> },
  },
})
