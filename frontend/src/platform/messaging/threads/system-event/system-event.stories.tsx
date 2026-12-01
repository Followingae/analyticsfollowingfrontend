import { defineStories } from '@/platform/kit/define'
import { dayOf } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, creatorRef, LONG_NAME, OMAR } from '@/platform/kit/fixtures/core'
import { earlierNote, threadEvent } from '@/platform/kit/fixtures/messaging'
import { EarlierNotes, SystemEvent } from './system-event'

export default defineStories({
  id: 'messaging/threads/system-event', layer: 'messaging', covers: ['04:system-event'],
  waived: {
    loading: 'It draws what it was given. The stream that reads it draws the skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <SystemEvent events={[threadEvent(0)]} /> },
    folded: { width: 'panel', render: () => <SystemEvent events={[threadEvent(0), threadEvent(1), threadEvent(2), threadEvent(3)]} /> },
    open: { width: 'panel', render: () => <SystemEvent events={[threadEvent(0), threadEvent(1)]} open /> },
    agent: { width: 'panel', render: () => <SystemEvent events={[threadEvent(0, { kind: 'agent', icon: 'sparkle', parts: ['CampaignManager booked a visit, Thu 19:00'] })]} /> },
    stopped: { width: 'panel', render: () => <SystemEvent events={[threadEvent(0, { kind: 'bad', icon: 'bellOff', parts: [creatorRef(0), ' replied STOP: messages paused'] })]} /> },
    earlier: { width: 'panel', render: () => <EarlierNotes notes={[earlierNote(), earlierNote({ label: 'Stage note', changedOn: dayOf(-2) })]} /> },
    'long-name': { width: 'panel', render: () => <SystemEvent events={[threadEvent(0, { parts: [{ ...OMAR, name: LONG_NAME }, ' moved this to Waiting on client'] })]} /> },
    arabic: { width: 'panel', render: () => <div className="flex flex-col gap-s2"><SystemEvent events={[threadEvent(0, { parts: [{ ...OMAR, name: ARABIC_NAME }, ' moved this to Waiting on client'] })]} /><EarlierNotes notes={[earlierNote({ body: ARABIC_LINE })]} /></div> },
    'no-data': { width: 'panel', render: () => <div className="flex flex-col gap-s2"><SystemEvent events={[]} /><EarlierNotes notes={[earlierNote({ at: null, by: null })]} /></div> },
  },
})
