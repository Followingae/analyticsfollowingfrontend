import type { AnyStoryFile } from '@/platform/kit/define'
import { MailFrame } from './mail-frame'

const BODY = '<div style="font-family: Arial, sans-serif; font-size: 15px; line-height: 24px; color: #1a1a1a; padding: 24px"><p>Hello Brand Co,</p><p>Two pieces of Summer Launch are ready for you to look at.</p><p><a href="https://example.com/review">Open the review</a></p><p>The team</p></div>'
const ARABIC = '<div dir="rtl" style="font-family: Arial, sans-serif; font-size: 16px; line-height: 28px; color: #1a1a1a; padding: 24px"><p>\u0645\u0631\u062d\u0628\u0627</p><p>\u0627\u0644\u0645\u062d\u062a\u0648\u0649 \u062c\u0627\u0647\u0632 \u0644\u0644\u0645\u0631\u0627\u062c\u0639\u0629.</p></div>'
/** Never a product page by itself: it is drawn by the stories of emails and by the preview of a confirm. */
export default {
  id: 'kit/mail-frame', layer: 'core', covers: [],
  do: ['Draw an email here whenever a story or a confirm shows one.'],
  dont: ['Never draw the HTML of an email into our own page.'],
  waived: { loading: 'A frame has no loading state: the email is given to it whole.', 'no-data': 'Every part of an email is required.' },
  stories: {
    default: { width: 'panel', render: () => <MailFrame subject="Summer Launch: 2 pieces to review" from="team@example.com" to={['sara@example.com']} html={BODY} /> },
    'long-name': { width: 'panel', render: () => <MailFrame form="wide" subject="Summer Launch and the autumn range: 123,456,789 pieces to review today" from="a-very-long-sender-name-for-the-team@example.com" to={['sara@example.com', 'omar@example.com', 'lina@example.com']} html={BODY} /> },
    arabic: { width: 'panel', render: () => <MailFrame form="wide" subject={'\u0645\u0631\u0627\u062c\u0639\u0629 \u0627\u0644\u0645\u062d\u062a\u0648\u0649'} from="team@example.com" to={['noura@example.com']} html={ARABIC} /> },
  },
} satisfies AnyStoryFile
