import { defineStories } from '@/platform/kit/define'
import { fromNow } from '@/platform/kit/fixtures/clock'
import { clock } from '@/platform/kit/fixtures/messaging'
import { ReplyClock } from './reply-clock'

export default defineStories({
  id: 'messaging/triage/reply-clock', layer: 'messaging', covers: ['04:reply-clock'],
  waived: {
    loading: 'It draws what it was given. The row that reads it draws the skeleton.',
    'long-name': 'Its words are ours and its time is short.',
    arabic: 'Its words are ours and its digits run left to right.',
  },
  stories: {
    default: { render: () => <ReplyClock clock={clock()} /> },
    'due-soon': { render: () => <ReplyClock clock={clock({ state: 'due_soon', due: fromNow(9) })} /> },
    over: { render: () => <ReplyClock clock={clock({ state: 'over', due: fromNow(-2) })} /> },
    'on-duty-told': { render: () => <ReplyClock clock={clock({ state: 'duty', due: fromNow(-12), duty_told_at: fromNow(-12) })} /> },
    'founder-told': { render: () => <ReplyClock clock={clock({ state: 'founder', due: fromNow(-80), duty_told_at: fromNow(-80), founder_told_at: fromNow(-20) })} /> },
    inline: { render: () => <ReplyClock clock={clock()} form="inline" /> },
    answered: { render: () => <ReplyClock clock={clock()} answered /> },
    'no-data': { render: () => <ReplyClock clock={null} /> },
  },
})
