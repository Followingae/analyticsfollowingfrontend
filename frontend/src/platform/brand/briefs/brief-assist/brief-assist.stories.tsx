import { defineStories } from '@/platform/kit/define'
import { assistState, LONG_TEXT, none } from '@/platform/kit/fixtures/brand'
import { ARABIC_LINE } from '@/platform/kit/fixtures/core'
import { BriefAssist, ProposedMark } from './brief-assist'

const P = { brief: 'brief_0', onAsk: none }
const F = { left: 3, onQuestions: none, onForm: none }

export default defineStories({
  id: 'brand/briefs/brief-assist', layer: 'brand', covers: ['07:brief-assist'],
  surfaces: ['brief'],
  do: ['Replaces BriefBot, Orb, BotSays and AiTextArea of components/brief/ui.tsx, Thinking and Found of BriefFlow.tsx.'],
  dont: ['No mascot, nothing sent, and nothing that stops somebody from typing.'],
  stories: {
    default: { width: 'panel', render: () => <BriefAssist {...P} {...F} on="on" kind="describe" state={null} /> },
    working: { width: 'panel', render: () => <BriefAssist {...P} {...F} on="on" kind="read" file="file_5" state={assistState({ kind: 'read', state: 'running' })} /> },
    filled: { width: 'panel', render: () => <BriefAssist {...P} {...F} on="on" kind="read" file="file_5" state={assistState({ kind: 'read', filled: ['campaign.name', 'audience.markets'] })} /> },
    tidy: { width: 'panel', render: () => <BriefAssist {...P} on="on" kind="tidy" field="campaign.background" text="new menu, families, two weeks" state={assistState({ kind: 'tidy', field: 'campaign.background', said: 'A new menu for families, for two weeks.' })} onUse={none} onKeep={none} /> },
    compose: { width: 'panel', render: () => <BriefAssist {...P} on="on" kind="compose" state={null} /> },
    proposed: { render: () => <ProposedMark from="document" onConfirm={none} /> },
    spent: { width: 'panel', render: () => <BriefAssist {...P} {...F} on={{ spent: 'The helper has done all it can today. Carry on by hand.' }} kind="describe" state={null} /> },
    off: { width: 'panel', render: () => <BriefAssist {...P} {...F} on="off" kind="describe" state={null} /> },
    loading: { width: 'panel', render: () => <BriefAssist {...P} {...F} on="on" kind="describe" state={assistState({ state: 'running' })} /> },
    error: { width: 'panel', render: () => <BriefAssist {...P} {...F} on="on" kind="read" file="file_5" state={assistState({ kind: 'read', state: 'failed', said: "Couldn't read that, carry on by hand." })} /> },
    'long-name': { width: 'panel', render: () => <BriefAssist {...P} on="on" kind="tidy" field="campaign.background" text={LONG_TEXT} state={assistState({ kind: 'tidy', field: 'campaign.background', said: LONG_TEXT })} onUse={none} onKeep={none} /> },
    arabic: { width: 'panel', render: () => <BriefAssist {...P} on="on" kind="tidy" field="campaign.background" text={ARABIC_LINE} state={assistState({ kind: 'tidy', field: 'campaign.background', said: ARABIC_LINE })} onUse={none} onKeep={none} /> },
    phone: { width: 'panel', render: () => <BriefAssist {...P} {...F} on="on" kind="describe" state={null} /> },
  },
})
