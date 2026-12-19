import { BarChart3, Megaphone, Smartphone, type LucideIcon } from 'lucide-react'
import type { ModuleKey, StartNeed } from '@/services/ssApi'

/** What each answer to "What do you need?" really means. Sign-up, /start and the walkthrough read this one list. */
export interface Stop { when: string; title: string; value: string; live?: ModuleKey; photo: string; prints?: boolean }
export interface Route { icon: LucideIcon; title: string; line: string; inside: string[]; cta: string }

export const ROUTES: Record<StartNeed, Route> = {
  self: {
    icon: BarChart3, title: "I'll do it myself", line: 'Six tools for your marketing team, on a monthly plan.',
    inside: ['Instagram report', 'Mentions', 'Competitors', 'Content planner', 'Creator match', 'Campaign briefs'], cta: 'Use the six tools',
  },
  campaign: {
    icon: Megaphone, title: 'Run a campaign for me', line: 'Our team does the work and you approve it.',
    inside: ['Creators picked for you', 'One price for the campaign', 'You approve the content', 'A report at the end'], cta: 'Let the team run it',
  },
  creator: { icon: Smartphone, title: "I'm a creator", line: 'Paid work from brands, in the creator app.', inside: ['Paid jobs', 'Barter offers', 'Payouts in the app'], cta: 'Get the creator app' },
}

/** The walkthrough, in the order a marketing team would use it. */
export const STOPS: Record<'self' | 'campaign', Stop[]> = {
  self: [
    { when: 'Start here', live: 'account', photo: 'account', title: 'Know what lifts your reach', value: 'Answer "what should we post more of?" with your own posts as the proof.' },
    { when: 'Then', live: 'mentions', photo: 'mentions', title: 'See who already posts about you', value: 'Content you did not pay for, what it would have cost, and who to invite back.' },
    { when: 'Then', live: 'competitors', photo: 'competitors', title: 'See who your rivals hire', value: 'Walk into the next meeting knowing which creators work for them, and how often.' },
    { when: 'Each month', live: 'planner', photo: 'planner', title: 'Get the month drafted', value: 'Captions, days and times are ready. Your team edits instead of starting from blank.' },
    { when: 'For a campaign', live: 'match', photo: 'match', title: 'Find the creators who fit', value: 'A ranked list with the reason for each name, so the choice is easy to defend.' },
    { when: 'For a campaign', live: 'briefs', photo: 'briefs', title: 'Send a brief, get a quote', value: 'It is written for you. Approve it and our team comes back with a price.' },
  ],
  campaign: [
    { when: 'You', live: 'briefs', photo: 'briefs', title: 'Tell us the goal', value: 'A few lines are enough. We turn them into a brief creators can follow.' },
    { when: 'Our team', live: 'match', photo: 'match', title: 'We bring the creators and a price', value: 'You see who we picked and why. Nothing starts until you say yes.' },
    { when: 'You', prints: true, photo: 'managed', title: 'Approve the content', value: 'See the posts before they go live, and ask for changes.' },
    { when: 'Our team', live: 'account', photo: 'account', title: 'See what it did', value: 'One report at the end that you can put in front of your boss.' },
  ],
}
