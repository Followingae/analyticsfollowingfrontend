import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { PhoneLogTab } from './phone-log-tab'

export default defineStories({
  id: 'messaging/phone/phone-log-tab', layer: 'messaging', covers: ['04:phone-log-tab'],
  waived: {
    loading: 'It reads nothing.',
    'no-data': 'Without a record it is the default story.',
  },
  stories: {
    default: { render: () => <PhoneLogTab about={null} onLog={() => undefined} /> },
    'on-a-campaign': { render: () => <PhoneLogTab about={SUMMER_LAUNCH} onLog={() => undefined} /> },
    'long-name': { render: () => <PhoneLogTab about={{ ...BRAND_CO, name: LONG_NAME }} onLog={() => undefined} /> },
    arabic: { render: () => <PhoneLogTab about={{ ...BRAND_CO, name: ARABIC_NAME }} onLog={() => undefined} /> },
  },
})
