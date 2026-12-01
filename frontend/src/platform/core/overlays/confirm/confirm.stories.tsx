import { defineStories } from '@/platform/kit/define'
import { ConfirmHost, createConfirms } from './confirm'

const CONFIRMS = createConfirms()

export default defineStories({
  id: 'core/overlays/confirm', layer: 'core', covers: ['02:confirm'],
  waived: {
    loading: 'The box is drawn from a card the press already holds. While the server writes that card the button that was pressed shows its pressed label.',
    'long-name': 'Its builder tells this one with a question in the queue, alone on the page. The typed stub answers every question no and draws nothing.',
    arabic: 'Its builder tells this one with a message in Arabic in the queue. The typed stub draws nothing.',
    'no-data': 'Without a question in the queue the host draws nothing: the story "default".',
  },
  stories: {
    default: { render: () => <ConfirmHost confirms={CONFIRMS} /> },
  },
})
