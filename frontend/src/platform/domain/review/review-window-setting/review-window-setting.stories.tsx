import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { LONG_NAME, ref } from '@/platform/kit/fixtures/core'
import { REVIEW_RULES, reviewWindow } from '@/platform/kit/fixtures/domain'
import { ReviewWindowSetting } from './review-window-setting'

export default defineStories({
  id: 'domain/review/review-window-setting', layer: 'domain', covers: ['07:review-window-setting'],
  waived: {
    loading: 'Its fields take their values from the form around it. While the rules are read that form draws its skeleton.',
    arabic: 'Its labels are ours and are written in English. The one thing typed in it is a clause\'s number.',
  },
  stories: {
    default: { width: 'panel', render: () => <ReviewWindowSetting form="client" preview={reviewWindow({ passed: 0 })} deemed={{ may: false, agreements: [] }} reminders="person" /> },
    campaign: { width: 'panel', render: () => <ReviewWindowSetting form="campaign" name="review" preview={reviewWindow({ passed: 0 })} inherited={REVIEW_RULES} following onChangeOwn={() => undefined} deemed={{ may: false, agreements: [ref('contract', 'Brand Co agreement')] }} reminders="person" /> },
    'long-name': { width: 'panel', render: () => <ReviewWindowSetting form="client" preview={reviewWindow({ days: 10, passed: 0, skipped: [{ name: LONG_NAME, before: 2 }] })} deemed={{ may: true, agreements: [ref('contract', LONG_NAME)] }} reminders="automatic" /> },
    'no-data': { width: 'panel', render: () => <ReviewWindowSetting form="app" preview={null} deemed={{ may: false, agreements: [] }} reminders="automatic" /> },
    'by-role': { width: 'panel', roles: ['founder', 'account', 'talent'], render: () => <ReviewWindowSetting form="client" preview={reviewWindow({ passed: 0 })} deemed={{ may: true, agreements: [ref('contract', 'Brand Co agreement')] }} reminders="person" setBy={{ windowDays: { by: 'account', at: at(-12, '10:00') } }} /> },
  },
})
