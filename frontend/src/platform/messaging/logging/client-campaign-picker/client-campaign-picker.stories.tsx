import { nothing } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { never, PICK_CAMPAIGNS, PICK_CLIENTS } from '@/platform/kit/fixtures/messaging'
import { ClientCampaignPicker } from './client-campaign-picker'

const clients = (text: string) => nothing(`clients-${text}`, PICK_CLIENTS)
const campaigns = (id: string) => nothing(`campaigns-${id}`, PICK_CAMPAIGNS)

export default defineStories({
  id: 'messaging/logging/client-campaign-picker', layer: 'messaging', covers: ['04:client-campaign-picker'],
  do: ['Replaces the client select of the old request dialog.'],
  stories: {
    default: { render: () => <ClientCampaignPicker label="Client and campaign" clients={clients} campaigns={campaigns} value={{ client: BRAND_CO, campaign: SUMMER_LAUNCH }} onChange={() => undefined} /> },
    general: { render: () => <ClientCampaignPicker label="Client and campaign" clients={clients} campaigns={campaigns} value={{ client: BRAND_CO, campaign: 'general' }} onChange={() => undefined} /> },
    fixed: { render: () => <ClientCampaignPicker label="Client and campaign" clients={clients} campaigns={campaigns} value={{ client: BRAND_CO, campaign: SUMMER_LAUNCH }} onChange={() => undefined} fixed /> },
    tiles: { width: 'panel', render: () => <ClientCampaignPicker label="Client and campaign" form="tiles" clients={clients} campaigns={campaigns} value={null} onChange={() => undefined} /> },
    inline: { width: 'panel', render: () => <ClientCampaignPicker label="Client and campaign" form="inline" clients={clients} campaigns={campaigns} text="sum" onChange={() => undefined} onDismiss={() => undefined} /> },
    filter: { render: () => <ClientCampaignPicker label="Client" form="filter" clients={clients} campaigns={campaigns} value={[BRAND_CO]} onChange={() => undefined} /> },
    error: { render: () => <ClientCampaignPicker label="Client and campaign" clients={clients} campaigns={campaigns} value={null} onChange={() => undefined} error="Choose the client" /> },
    loading: { render: () => <ClientCampaignPicker label="Client and campaign" form="tiles" clients={() => never('clients')} campaigns={() => never('campaigns')} value={null} onChange={() => undefined} /> },
    'long-name': { render: () => <ClientCampaignPicker label="Client and campaign" clients={clients} campaigns={campaigns} value={{ client: { ...BRAND_CO, name: LONG_NAME }, campaign: { ...SUMMER_LAUNCH, name: LONG_NAME } }} onChange={() => undefined} /> },
    arabic: { render: () => <ClientCampaignPicker label="Client and campaign" clients={clients} campaigns={campaigns} value={{ client: { ...BRAND_CO, name: ARABIC_NAME }, campaign: 'general' }} onChange={() => undefined} /> },
    'no-data': { render: () => <ClientCampaignPicker label="Client and campaign" clients={() => nothing('clients-none', [])} campaigns={() => nothing('campaigns-none', [])} value={null} onChange={() => undefined} /> },
  },
})
