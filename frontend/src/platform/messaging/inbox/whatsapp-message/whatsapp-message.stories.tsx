import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, creatorRef, LONG_NAME } from '@/platform/kit/fixtures/core'
import { DELIVERIES, delivery, message } from '@/platform/kit/fixtures/messaging'
import { DeliveryTicks, WhatsAppMessage } from './whatsapp-message'

const theirs = message(0, { author: { is: 'creator', ref: creatorRef(0) }, origin: 'whatsapp' })
const ours = message(1, { origin: 'whatsapp', delivery: delivery('read') })

export default defineStories({
  id: 'messaging/inbox/whatsapp-message', layer: 'messaging', covers: ['04:whatsapp-message'],
  do: ['Replaces the message rows of the open call chats and the WhatsApp rows of the desk.'],
  waived: {
    loading: 'It draws what it was given. The stream that reads it draws the skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <WhatsAppMessage message={theirs} extra={null} actions={<span>Actions</span>} /> },
    ours: { width: 'panel', render: () => <WhatsAppMessage message={ours} extra={null} /> },
    'by-the-agent': { width: 'panel', render: () => <WhatsAppMessage message={message(1, { origin: 'whatsapp', author: { is: 'agent', agent: 'campaign_manager' }, delivery: delivery('delivered') })} extra={null} /> },
    template: { width: 'panel', render: () => <WhatsAppMessage message={ours} extra={{ template: { name: 'visit_reminder', buttons: ['Yes', 'Another time'] }, place: null, contact: null, line: null }} /> },
    place: { width: 'panel', render: () => <WhatsAppMessage message={message(0, { author: { is: 'creator', ref: creatorRef(0) }, body: null })} extra={{ template: null, place: { name: 'Brand Co Cafe', area: 'Marina', href: 'https://example.com/map' }, contact: null, line: null }} /> },
    contact: { width: 'panel', render: () => <WhatsAppMessage message={message(0, { author: { is: 'creator', ref: creatorRef(0) }, body: null })} extra={{ template: null, place: null, contact: { name: 'Omar Khalil' }, line: null }} /> },
    deliveries: { width: 'panel', render: () => <div className="flex flex-col gap-s1">{DELIVERIES.map((d) => <DeliveryTicks key={d.state} delivery={d} />)}</div> },
    failed: { width: 'panel', render: () => <WhatsAppMessage message={message(1, { origin: 'whatsapp', delivery: delivery('failed', 'WhatsApp refused it: outside the 24 hours, use a template') })} extra={null} onWriteAgain={() => undefined} /> },
    leadership: { width: 'panel', roles: ['founder'], render: () => <WhatsAppMessage message={ours} extra={{ template: null, place: null, contact: null, line: 'the app number' }} /> },
    'long-name': { width: 'panel', render: () => <WhatsAppMessage message={message(0, { author: { is: 'creator', ref: { ...creatorRef(0), name: LONG_NAME } }, body: LONG_NAME })} extra={{ template: { name: LONG_NAME, buttons: [LONG_NAME] }, place: null, contact: null, line: null }} /> },
    arabic: { width: 'panel', render: () => <WhatsAppMessage message={message(0, { author: { is: 'creator', ref: { ...creatorRef(0), name: ARABIC_NAME } }, body: ARABIC_LINE, answered: ARABIC_NAME })} extra={null} /> },
    'no-data': { width: 'panel', render: () => <WhatsAppMessage message={message(0, { body: null, delivery: null })} extra={null} /> },
  },
})
