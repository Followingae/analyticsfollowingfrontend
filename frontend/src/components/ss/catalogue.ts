import type { ContentType, ModuleKey } from '@/services/ssApi'

/** Line icons from the approved design (24px grid, 1.7 stroke). */
export const ICONS: Record<string, string> = {
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  up: '<path d="M7 17 17 7M9 7h8v8"/>',
  home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m21 16-5-5L5 21"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.3.3 3.9 2 4.5 4.5"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  swap: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  coins: '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5c0-1.6-2.4-2.9-5.5-3"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  alert: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17.5h.01"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6.5 15h4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  Reel: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M8 3l2.5 5M14 3l2.5 5"/><path d="M10 12v5l4.5-2.5z"/>',
  Carousel: '<rect x="6" y="4" width="12" height="16" rx="2.5"/><path d="M3 7v10M21 7v10"/>',
  Story: '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3.2 2.2"/><circle cx="12" cy="12" r="4"/>',
  Post: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m21 16-5-5L5 21"/>',
}

/** [icon, tint] per content type, as ss.css variables so dark mode swaps them (deep tint, same-hue icon). */
export const TONE: Record<ContentType, [string, string]> = {
  Reel: ['var(--reel)', 'var(--reel-t)'],
  Carousel: ['var(--car)', 'var(--car-t)'],
  Story: ['var(--story)', 'var(--story-t)'],
  Post: ['var(--post)', 'var(--post-t)'],
}

/** The same tones as hex, for canvas drawing (which cannot read CSS variables). Kept in step with ss.css. */
export const TONE_HEX: Record<'light' | 'dark', Record<ContentType, [string, string]>> = {
  light: { Reel: ['#3e63dd', '#edf2fe'], Carousel: ['#12a594', '#e7f9f5'], Story: ['#d6409f', '#fcf0f7'], Post: ['#e5701a', '#fff1e7'] },
  dark: { Reel: ['#7d9bf5', '#1b2547'], Carousel: ['#3fd0b8', '#0f2e2a'], Story: ['#ec7cc2', '#36152b'], Post: ['#f39a55', '#3a2412'] },
}

export const CONTENT_TYPES: ContentType[] = ['Reel', 'Carousel', 'Story', 'Post']

export interface ModuleInfo {
  key: ModuleKey
  n: string
  title: string
  short: string
  href: string
  icon: string
  line: string
  does: string[]
  cost: string[]
  /** Monthly modules are switched on (a subscription in credits); the rest charge per use. */
  monthly: boolean
}

export const MODULES: ModuleInfo[] = [
  { key: 'account', n: '01', title: 'Account Intelligence', short: 'Account', href: '/intelligence', icon: 'spark', monthly: true,
    line: 'Connect once. We tell you what actually lifts your reach.',
    does: ['Reads your public Instagram posts', 'Three headline insights in plain words', 'Your best hour and day, format mix and top posts'],
    cost: ['First report free', '80 credits a month'] },
  { key: 'mentions', n: '02', title: 'Free mentions', short: 'Mentions', href: '/mentions', icon: 'heart', monthly: true,
    line: 'Creators who posted about you without being paid. We catch every one.',
    does: ['Every post that tags you, each week', 'What those posts would have cost you', 'Ask to reuse a post, or invite them to a campaign'],
    cost: ['80 credits a month'] },
  { key: 'competitors', n: '03', title: 'Competitors', short: 'Competitors', href: '/competitors', icon: 'chart', monthly: true,
    line: 'The brands fighting for your audience, with names and logos, tracked weekly.',
    does: ['We suggest your rivals, you confirm 3 to 8', 'Share of voice from creator posts', 'Who posts for them, and how often they rehire'],
    cost: ['150 to build', '100 a month'] },
  { key: 'planner', n: '04', title: 'Content Planner', short: 'Planner', href: '/planner', icon: 'cal', monthly: false,
    line: 'Posts drafted from what works for you. Drag to move, tap to open.',
    does: ['A month, quarter or year of posts', 'Each with a caption and the reason for it', 'Export to your calendar, or send to a brief'],
    cost: ['40 a month', '100 a quarter', '300 a year'] },
  { key: 'match', n: '05', title: 'Creator Match', short: 'Creator Match', href: '/match', icon: 'users', monthly: false,
    line: 'Tell us the goal. We rank the creators who fit, with the reasons.',
    does: ['Ranked from our creator database', 'Shortlist for free', 'Ask us for pricing, free'],
    cost: ['10 a search', 'Pricing request free'] },
  { key: 'briefs', n: '06', title: 'Briefs', short: 'Briefs', href: '/briefs', icon: 'doc', monthly: false,
    line: 'Written for you from your data, then sent to our team for a quote.',
    does: ['Drafted from your report, plan and creators', 'The same brief our team uses', 'Approve it and our quote comes back in 24 hours'],
    cost: ['20 a draft'] },
]

export const moduleInfo = (k: ModuleKey) => MODULES.find((m) => m.key === k)!
