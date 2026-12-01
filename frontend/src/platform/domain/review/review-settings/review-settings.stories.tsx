import { defineStories } from '@/platform/kit/define'
import { BRAND_CO, failed, LONG_NAME, ready, ref, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { previewOf, REVIEW_RULES, REVIEW_SETTINGS, RULES_SCHEMA } from '@/platform/kit/fixtures/domain'
import type { ReviewSettingsData } from './review-settings.types'
import { ReviewSettings, ReviewSettingsSkeleton } from './review-settings'

export default defineStories({
  id: 'domain/review/review-settings', layer: 'domain', covers: ['07:review-settings-screen'],
  waived: {
    arabic: 'Its labels are ours and are written in English. The one thing typed in it is a clause\'s number.',
  },
  stories: {
    default: { width: 'panel', render: () => <ReviewSettings scope="client" of={BRAND_CO} read={ready(REVIEW_SETTINGS)} schema={RULES_SCHEMA} preview={previewOf} onSave={async () => 'done'} /> },
    campaign: { width: 'panel', render: () => <ReviewSettings scope="campaign" of={SUMMER_LAUNCH} read={ready({ ...REVIEW_SETTINGS, inherited: REVIEW_RULES, following: true })} schema={RULES_SCHEMA} preview={previewOf} onSave={async () => 'done'} /> },
    loading: { width: 'panel', render: () => <ReviewSettingsSkeleton /> },
    failed: { width: 'panel', render: () => <ReviewSettings scope="client" of={BRAND_CO} read={failed<ReviewSettingsData>()} schema={RULES_SCHEMA} preview={previewOf} onSave={async () => 'not-done'} /> },
    'long-name': { width: 'panel', render: () => <ReviewSettings scope="client" of={{ ...BRAND_CO, name: LONG_NAME }} read={ready({ ...REVIEW_SETTINGS, rules: { ...REVIEW_RULES, lapse: 'deemed' as const, clause: LONG_NAME, agreementId: 'contract_1' }, deemed: { may: true, agreements: [ref('contract', LONG_NAME)] } })} schema={RULES_SCHEMA} preview={previewOf} onSave={async () => 'done'} /> },
    'no-data': { width: 'panel', render: () => <ReviewSettings scope="client" of={BRAND_CO} read={ready({ ...REVIEW_SETTINGS, deemed: { may: false, agreements: [] }, setBy: {} })} schema={RULES_SCHEMA} preview={previewOf} onSave={async () => 'done'} /> },
    'by-role': { width: 'panel', roles: ['founder', 'account', 'talent'], render: () => <ReviewSettings scope="client" of={BRAND_CO} read={ready({ ...REVIEW_SETTINGS, deemed: { may: true, agreements: [ref('contract', 'Brand Co agreement')] } })} schema={RULES_SCHEMA} preview={previewOf} onSave={async () => 'submitted'} /> },
  },
})
