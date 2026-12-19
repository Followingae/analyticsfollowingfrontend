'use client'

/**
 * Every answer a sourcing brief can hold: its name, its question, how it reads, how it is
 * changed. One list, so the form, the founder's approval and what talent read can never
 * disagree about what a brief is made of.
 *
 * The server decides who may read or write an answer (app/services/round_brief.py): one that
 * is not this reader's never arrives here at all.
 */
import * as React from 'react'
import {
  Ban, CalendarClock, CalendarDays, Clapperboard, Coins, Eye, FileCheck2, Gift, HandCoins, Languages, Lightbulb,
  ListChecks, MapPin, Megaphone, MessageSquareQuote, Repeat2, Ruler, Shapes, ShieldBan, StickyNote, Store,
  Target, Tv, Users, UserRound, type LucideIcon,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Aed } from '@/components/console/primitives'
import {
  Choice, Dates, Gifts, Num, Pick, Posts, Split, Tags, Words, type EditProps,
} from '@/components/console/brief/editors'
import { briefDeliverables, compMode, deliverableLabel } from '@/lib/areaBrief'
import type { AreaBrief, BriefSplit } from '@/services/imdListsApi'

export type Group = 'founder' | 'campaign' | 'creators' | 'offer' | 'content'

export interface Answer {
  key: string
  group: Group
  label: string
  icon: LucideIcon
  /** The brief fields it owns, so "please check" from the reader lands on the right one. */
  fields: (keyof AreaBrief)[]
  /** Asked when missing, because the round is easier with it. Lower comes first. */
  ask?: { order: number; question: string; hint?: string; when?: (b: AreaBrief) => boolean }
  /** Sentences rather than facts: takes the whole width. */
  wide?: boolean
  applies?: (b: AreaBrief) => boolean
  read: (b: AreaBrief) => React.ReactNode | null
  Edit: React.ComponentType<EditProps>
}

const k = (n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(1)}K` : String(n))
const n0 = (n: number) => Number(n).toLocaleString('en-US')
export const day = (iso?: string | null) => {
  const d = iso ? new Date(`${String(iso).slice(0, 10)}T00:00:00`) : null
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''
}
const csv = (v?: string) => (v || '').split(',').map((x) => x.trim()).filter(Boolean)
const text = (v?: string) => (v?.trim() ? v : null)
const isCash = (b: AreaBrief) => compMode(b) !== 'barter'
const isBarter = (b: AreaBrief) => compMode(b) !== 'cash'

/** One sentence as a sentence, several lines as points. */
export function Points({ text: t }: { text?: string }) {
  const all = (t || '').split('\n').map((x) => x.replace(/^[-•*]\s*/, '').trim()).filter(Boolean)
  if (all.length < 2) return <span>{all[0]}</span>
  return (
    <ul className="flex flex-col gap-ds-1">
      {all.map((x, i) => (
        <li key={i} className="flex gap-ds-2">
          <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />{x}
        </li>
      ))}
    </ul>
  )
}
const points = (v?: string) => (text(v) ? <Points text={v} /> : null)
const shares = (v?: BriefSplit[]) =>
  (v || []).filter((x) => x.label).map((x) => (x.pct ? `${x.label} ${x.pct}%` : x.label)).join(', ') || null

const OBJECTIVE: [NonNullable<AreaBrief['objective']>, string][] = [
  ['awareness', 'Be seen'], ['launch', 'Launch something'], ['footfall', 'Bring people in'], ['sales', 'Sell'],
  ['content', 'Get content'], ['event', 'An event']]
const USAGE: [NonNullable<AreaBrief['usage_rights']>, string][] = [
  ['organic', 'Their own post only'], ['paid_ads', 'The client may run it as an ad'], ['full_buyout', 'The client owns it']]
const KINDS = ['Fashion', 'Beauty', 'Lifestyle', 'Family', 'Food', 'Fitness', 'Travel', 'Automotive', 'Entertainment', 'Tech', 'Luxury']
const CITIES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Al Ain', 'Ras Al Khaimah', 'Riyadh', 'Jeddah', 'Dammam']
const MARKETS = ['UAE', 'KSA', 'Qatar', 'Kuwait', 'Bahrain', 'Oman']
const SIZES: [string, number, number | undefined][] = [
  ['5K to 25K', 5000, 25000], ['25K to 100K', 25000, 100000], ['100K to 500K', 100000, 500000], ['500K and up', 500000, undefined]]
const BACK = ['Profile link', 'Followers', 'City', 'Nearest store', 'Rate', 'Languages', 'Past work', 'Availability']

/* In the order they are read. */
export const ANSWERS: Answer[] = [
  { key: 'limit', group: 'founder', label: 'Pay per creator', icon: Coins, applies: isCash,
    fields: ['budget_min', 'budget_max', 'budget_per_creator'],
    read: (b) => {
      const [lo, hi] = [b.budget_min, b.budget_max]
      if (lo && hi) return <span className="inline-flex flex-wrap gap-x-1.5"><Aed>{n0(lo)}</Aed> to <Aed>{n0(hi)}</Aed></span>
      if (hi) return <span className="inline-flex gap-1.5">Up to <Aed>{n0(hi)}</Aed></span>
      if (lo) return <span className="inline-flex gap-1.5">From <Aed>{n0(lo)}</Aed></span>
      return b.budget_per_creator ? <Aed>{n0(b.budget_per_creator)}</Aed> : null
    },
    Edit: ({ b, set }) => (
      <div className="flex gap-ds-3">
        <Num label="From, AED" value={b.budget_min} onChange={(budget_min) => set({ budget_min })} />
        <Num label="Up to, AED" value={b.budget_max} onChange={(budget_max) => set({ budget_max })} />
      </div>) },
  { key: 'founder_note', group: 'founder', label: 'Note to talent', icon: MessageSquareQuote, fields: ['founder_note'],
    read: (b) => points(b.founder_note),
    Edit: ({ b, set }) => <Words rows={2} value={b.founder_note} placeholder="What they should know or do first"
                                 onChange={(founder_note) => set({ founder_note })} /> },

  { key: 'campaign', group: 'campaign', label: 'What it is', icon: Megaphone, wide: true, fields: ['campaign'],
    read: (b) => points(b.campaign),
    Edit: ({ b, set }) => <Words value={b.campaign} placeholder="What it is, and why they are doing it"
                                 onChange={(campaign) => set({ campaign })} /> },
  { key: 'objective', group: 'campaign', label: 'The goal', icon: Target, fields: ['objective'],
    read: (b) => OBJECTIVE.find(([v]) => v === b.objective)?.[1] || null,
    Edit: ({ b, set }) => <Pick value={b.objective} options={OBJECTIVE} onPick={(objective) => set({ objective })} /> },
  { key: 'dates', group: 'campaign', label: 'Goes live', icon: CalendarDays, fields: ['live_from', 'live_to', 'dates_firm'],
    ask: { order: 6, question: 'When does content go live?', when: (b) => !b.key_dates },
    read: (b) => {
      const [f, t] = [day(b.live_from), day(b.live_to)]
      const when = f && t ? (f === t ? f : `${f} to ${t}`) : f ? `From ${f}` : t ? `By ${t}` : ''
      return when ? `${when}${b.dates_firm ? ', fixed' : ''}` : null
    },
    Edit: Dates },
  { key: 'key_dates', group: 'campaign', label: 'Dates to know', icon: CalendarClock, wide: true, fields: ['key_dates'],
    read: (b) => points(b.key_dates),
    Edit: ({ b, set }) => <Words rows={2} value={b.key_dates} placeholder="One week before Eid"
                                 onChange={(key_dates) => set({ key_dates })} /> },

  { key: 'kinds', group: 'creators', label: 'What kind', icon: Shapes, fields: ['categories'],
    ask: { order: 0, question: 'What kind of creators?', hint: 'Pick as many as fit.' },
    read: (b) => (b.categories?.length ? b.categories.map((c) => c.charAt(0).toUpperCase() + c.slice(1)).join(', ') : null),
    Edit: ({ b, set }) => <Tags value={b.categories} usual={KINDS} placeholder="Something else"
                                onChange={(categories) => set({ categories })} /> },
  { key: 'count', group: 'creators', label: 'How many', icon: Users, fields: ['target_count', 'paid_count', 'barter_count'],
    ask: { order: 1, question: 'How many creators?', hint: 'A rough number is fine.' },
    read: (b) => {
      const split = [b.paid_count && `${b.paid_count} paid`, b.barter_count && `${b.barter_count} barter`].filter(Boolean).join(', ')
      // "As many as the budget covers" beside a number of barter: the number is not the whole of it.
      if (!b.target_count && !b.paid_count && b.barter_count && b.comp_mode === 'both') return `Paid, plus ${b.barter_count} barter`
      return b.target_count ? `${b.target_count}${split ? `, ${split}` : ''}` : split || null
    },
    Edit: ({ b, set }) => (
      <div className="flex flex-col gap-ds-3">
        <div className="flex flex-wrap gap-ds-2">
          {[5, 10, 20, 35, 50].map((n) => (
            <Choice key={n} on={b.target_count === n} onClick={() => set({ target_count: n })}>{n}</Choice>))}
        </div>
        <div className="flex gap-ds-3">
          <Num label="In total" value={b.target_count} onChange={(target_count) => set({ target_count })} />
          {compMode(b) === 'both' && <>
            <Num label="Paid" value={b.paid_count} onChange={(paid_count) => set({ paid_count })} />
            <Num label="Barter" value={b.barter_count} onChange={(barter_count) => set({ barter_count })} />
          </>}
        </div>
      </div>) },
  { key: 'mix', group: 'creators', label: 'The mix', icon: Repeat2, fields: ['mix'],
    read: (b) => shares(b.mix),
    Edit: ({ b, set }) => <Split value={b.mix} usual={['Fashion and lifestyle', 'Mums', 'Beauty', 'Food']} onChange={(mix) => set({ mix })} /> },
  { key: 'size', group: 'creators', label: 'Followers', icon: Ruler, fields: ['followers_min', 'followers_max', 'size_mix'],
    ask: { order: 4, question: 'How big should they be?' },
    read: (b) => {
      const [lo, hi] = [b.followers_min, b.followers_max]
      const range = lo && hi ? `${k(lo)} to ${k(hi)}` : lo ? `${k(lo)} and up` : hi ? `Up to ${k(hi)}` : ''
      if (!range && !b.size_mix) return null
      return <>{range}{b.size_mix && (
        <span className={range ? 'block text-ds-caption font-normal text-muted-foreground' : undefined}>{b.size_mix}</span>)}</>
    },
    Edit: ({ b, set }) => (
      <div className="flex flex-col gap-ds-3">
        <div className="flex flex-wrap gap-ds-2">
          {SIZES.map(([label, lo, hi]) => (
            <Choice key={label} on={b.followers_min === lo && b.followers_max === hi}
                    onClick={() => set({ followers_min: lo, followers_max: hi })}>{label}</Choice>))}
        </div>
        <div className="flex gap-ds-3">
          <Num label="From" value={b.followers_min} onChange={(followers_min) => set({ followers_min })} />
          <Num label="To" value={b.followers_max} onChange={(followers_max) => set({ followers_max })} />
        </div>
        <Input value={b.size_mix ?? ''} placeholder="Mostly 30K to 40K, plus a few bigger names" aria-label="The balance of sizes"
               onChange={(e) => set({ size_mix: e.target.value || undefined })} />
      </div>) },
  { key: 'gender', group: 'creators', label: 'Women or men', icon: UserRound, fields: ['creator_gender'],
    read: (b) => ({ women: 'Women only', men: 'Men only', any: 'Anybody' } as Record<string, string>)[b.creator_gender || ''] || null,
    Edit: ({ b, set }) => <Pick value={b.creator_gender} options={[['women', 'Women only'], ['men', 'Men only'], ['any', 'Anybody']]}
                                onPick={(creator_gender) => set({ creator_gender })} /> },
  { key: 'languages', group: 'creators', label: 'Languages', icon: Languages, fields: ['languages'],
    read: (b) => shares(b.languages),
    Edit: ({ b, set }) => <Split value={b.languages} usual={['Arabic', 'English', 'Urdu', 'Russian']}
                                 onChange={(languages) => set({ languages })} /> },
  { key: 'place', group: 'creators', label: 'Based in', icon: MapPin, fields: ['market', 'cities'],
    ask: { order: 2, question: 'Where should they be based?' },
    read: (b) => [b.cities?.join(', '), b.market].filter(Boolean).join(', ') || null,
    Edit: ({ b, set }) => {
      const all = csv(b.market)
      return (
        <div className="flex flex-col gap-ds-3">
          <div className="flex flex-wrap gap-ds-2">
            {MARKETS.map((m) => (
              <Choice key={m} on={all.includes(m)} onClick={() => set({
                market: (all.includes(m) ? all.filter((x) => x !== m) : [...all, m]).join(', ') || undefined })}>{m}</Choice>))}
          </div>
          <span className="text-ds-caption text-muted-foreground">Cities, when it matters</span>
          <Tags value={b.cities} usual={CITIES} placeholder="Another city" onChange={(cities) => set({ cities })} />
        </div>)
    } },
  { key: 'audience', group: 'creators', label: 'Who they reach', icon: Eye, fields: ['audience'],
    read: (b) => points(b.audience),
    Edit: ({ b, set }) => <Words rows={2} value={b.audience} placeholder="Families in the UAE" onChange={(audience) => set({ audience })} /> },
  { key: 'avoid', group: 'creators', label: 'Keep away from', icon: ShieldBan, fields: ['avoid_brands', 'exclusivity_days'],
    read: (b) => [b.avoid_brands?.join(', '), b.exclusivity_days ? `no rivals for ${b.exclusivity_days} days` : ''].filter(Boolean).join(', ') || null,
    Edit: ({ b, set }) => (
      <div className="flex flex-col gap-ds-3">
        <Tags value={b.avoid_brands} usual={[]} placeholder="A brand they must not have worked with"
              onChange={(avoid_brands) => set({ avoid_brands })} />
        <Num label="Days without a rival brand" value={b.exclusivity_days} onChange={(exclusivity_days) => set({ exclusivity_days })} />
      </div>) },

  { key: 'mode', group: 'offer', label: 'Paid or barter', icon: HandCoins, fields: ['comp_mode'],
    ask: { order: 5, question: 'Are creators paid, or is it barter?' },
    read: (b) => (b.comp_mode ? { cash: 'Paid', barter: 'Barter', both: 'Paid and barter' }[b.comp_mode] : null),
    Edit: ({ b, set }) => <Pick value={b.comp_mode} options={[['cash', 'Paid'], ['barter', 'Barter'], ['both', 'Both']]}
                                onPick={(comp_mode) => set({ comp_mode })} /> },
  { key: 'client_budget', group: 'offer', label: "Client's paid budget", icon: Coins, applies: isCash,
    fields: ['client_budget', 'client_budget_kind'],
    ask: { order: 5.1, question: 'What can the client spend?', hint: 'Talent never see this.', when: (b) => !!b.comp_mode },
    read: (b) => (b.client_budget ? <span className="inline-flex gap-1.5"><Aed>{n0(b.client_budget)}</Aed>{b.client_budget_kind === 'monthly' ? 'a month' : ''}</span> : null),
    Edit: ({ b, set }) => (
      <div className="flex flex-col gap-ds-3">
        <Num label="AED" value={b.client_budget} onChange={(client_budget) => set({ client_budget })} />
        <Pick value={b.client_budget_kind || 'campaign'} options={[['campaign', 'For this campaign'], ['monthly', 'Every month']]}
              onPick={(v) => set({ client_budget_kind: v || 'campaign' })} />
      </div>) },
  { key: 'client_barter_budget', group: 'offer', label: "Client's barter budget", icon: Coins, applies: isBarter,
    fields: ['client_barter_budget'],
    read: (b) => (b.client_barter_budget ? <Aed>{n0(b.client_barter_budget)}</Aed> : null),
    Edit: ({ b, set }) => <Num label="AED in total" value={b.client_barter_budget}
                               onChange={(client_barter_budget) => set({ client_barter_budget })} /> },
  { key: 'gift', group: 'offer', label: 'Each barter creator gets', icon: Gift, applies: isBarter, fields: ['barter_items'],
    ask: { order: 5.2, question: 'What does each barter creator get?' },
    read: (b) => {
      const all = (b.barter_items || []).filter((i) => i.name)
      return all.length ? (
        <span className="flex flex-col gap-ds-1">
          {all.map((i, n) => (
            <span key={n} className="inline-flex flex-wrap gap-x-1.5"><span>{i.name}</span>{i.value_aed ? <><span>worth</span><Aed>{n0(i.value_aed)}</Aed></> : null}</span>))}
        </span>) : null
    },
    Edit: Gifts },

  { key: 'posts', group: 'content', label: 'Each creator posts', icon: Clapperboard, fields: ['deliverable_specs', 'deliverables'],
    ask: { order: 3, question: 'What does each creator post?' },
    read: (b) => { const d = briefDeliverables(b); return d.length ? d.map(deliverableLabel).join(', ') : null },
    Edit: Posts },
  { key: 'visit', group: 'content', label: 'The visit', icon: Store, fields: ['visit', 'visit_details', 'fulfilment_mode'],
    read: (b) => text(b.visit_details) || (b.visit || b.fulfilment_mode === 'dine_in' ? 'They visit in person'
      : b.fulfilment_mode === 'delivery' ? 'It is sent to them' : b.visit === false ? 'No visit' : null),
    Edit: ({ b, set }) => (
      <div className="flex flex-col gap-ds-3">
        <Pick value={b.visit ? 'yes' : b.visit === false ? 'no' : undefined} options={[['yes', 'They visit'], ['no', 'No visit']]}
              onPick={(v) => set({ visit: v ? v === 'yes' : undefined, fulfilment_mode: v ? (v === 'yes' ? 'dine_in' : 'delivery') : undefined,
                                   ...(v === 'no' ? { visit_details: undefined } : {}) })} />
        {b.visit !== false && <Words rows={2} value={b.visit_details} placeholder="Which places, and what they do there"
                                     onChange={(visit_details) => set({ visit_details })} />}
      </div>) },
  { key: 'ideas', group: 'content', label: 'The idea', icon: Lightbulb, fields: ['content_ideas'],
    read: (b) => points(b.content_ideas),
    Edit: ({ b, set }) => <Words value={b.content_ideas} placeholder="What the content is about" onChange={(content_ideas) => set({ content_ideas })} /> },
  { key: 'must', group: 'content', label: 'Must show', icon: ListChecks, fields: ['must_show'],
    read: (b) => points(b.must_show),
    Edit: ({ b, set }) => <Words value={b.must_show} placeholder="One point on each line" onChange={(must_show) => set({ must_show })} /> },
  { key: 'never', group: 'content', label: 'Must not', icon: Ban, fields: ['must_not'],
    read: (b) => points(b.must_not),
    Edit: ({ b, set }) => <Words value={b.must_not} placeholder="One point on each line" onChange={(must_not) => set({ must_not })} /> },
  { key: 'approvals', group: 'content', label: 'Approvals', icon: FileCheck2, fields: ['approvals'],
    read: (b) => points(b.approvals),
    Edit: ({ b, set }) => <Words rows={2} value={b.approvals} placeholder="Scripts approved before filming" onChange={(approvals) => set({ approvals })} /> },
  { key: 'usage', group: 'content', label: 'Using the content', icon: Tv, fields: ['usage_rights', 'usage_days'],
    ask: { order: 7, question: 'Can the client run the content as an ad?', hint: 'It changes what creators charge.' },
    read: (b) => {
      const u = USAGE.find(([v]) => v === b.usage_rights)?.[1]
      return u ? `${u}${b.usage_days ? `, ${b.usage_days} days` : ''}` : null
    },
    Edit: ({ b, set }) => (
      <div className="flex flex-col gap-ds-3">
        <Pick value={b.usage_rights} options={USAGE} onPick={(usage_rights) => set({ usage_rights })} />
        {b.usage_rights && b.usage_rights !== 'organic' && (
          <Num label="For how many days" value={b.usage_days} onChange={(usage_days) => set({ usage_days })} />)}
      </div>) },
  { key: 'back', group: 'content', label: 'Send back for each', icon: ListChecks, fields: ['talent_return'],
    read: (b) => b.talent_return?.join(', ') || null,
    Edit: ({ b, set }) => <Tags value={b.talent_return} usual={BACK} placeholder="Something else"
                                onChange={(talent_return) => set({ talent_return })} /> },
  { key: 'notes', group: 'content', label: 'Anything else', icon: StickyNote, wide: true, fields: ['notes'],
    read: (b) => points(b.notes),
    Edit: ({ b, set }) => <Words value={b.notes} placeholder="Whatever fits nowhere above" onChange={(notes) => set({ notes })} /> },
]

export const GROUPS: [Group, string][] = [
  ['founder', 'From the founder'], ['campaign', 'The campaign'], ['creators', 'Who to find'], ['offer', 'The offer'], ['content', 'What they make']]

export const inPlay = (a: Answer, b: AreaBrief) => !a.applies || a.applies(b)

/** The few that make a round easier to work, when they are missing. Never more than five. */
export const openQuestions = (b: AreaBrief, skipped: string[]): Answer[] =>
  ANSWERS.filter((a) => a.ask && inPlay(a, b) && !a.read(b) && !skipped.includes(a.key) && (!a.ask.when || a.ask.when(b)))
    .sort((x, y) => x.ask!.order - y.ask!.order).slice(0, 5)

/** Enough for somebody to start: what kind of creator, or the campaign in words. */
export const canSend = (b: AreaBrief) =>
  !!(b.categories?.length || b.target_count || text(b.market) || text(b.campaign) || text(b.notes))
