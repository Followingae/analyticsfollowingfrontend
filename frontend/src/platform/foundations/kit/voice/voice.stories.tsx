import type { ReactNode } from 'react'
import { UNSURE } from '@/platform/data/wire.pure'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { compact, MINUS, percent } from '@/platform/lib/format.pure'
import { age, due, full, past } from '@/platform/lib/time.pure'
import type { Verb } from '@/platform/state/verb'
import { booking } from '@/platform/state/maps/booking.map'
import { proposal } from '@/platform/state/maps/proposal.map'
import { reviewItem } from '@/platform/state/maps/review_item.map'
import type { StateMap } from '@/platform/state/define'
import { VERBS } from '@/platform/state/verbs'

/** Monday 30 November 2026, 14:05 in the UAE. */
const NOW = '2026-11-30T10:05:00Z'
const RULES = [['Verb and noun', 'Send proposal, Add creators, Copy link'], ['Sentence case', 'Sent to clients, All creators'], ['Roles, never names', 'With Talent, with your Account Manager'], ['What to do, in twelve words', 'Type a number, like 40.'], ['A fact, in the past', 'Guide sent to Sara Haddad'], ['One and many', '1 creator, 12 creators'], ['A range in words', '1,200 to 1,800'], ['Warm to a creator', 'This one is full. Your profile is saved for the next one.'], ['Never late to a client', 'Past due']] as const
const NEVER = ['A dash where a comma or a full stop does it', 'A picture character', 'Please, successfully, oops', 'A clock with twelve hours', 'The letters of the currency on a screen', 'A name of somebody in the team in a label', 'Submit, OK, Yes']
const ERRORS = [UNSURE, 'The request did not reach the server.', 'This page is not part of your role.', 'Refresh this page.', 'There is nobody to send this to yet.', 'Showing 14:05. Try again', "Something's off"]
const ASKED = ['Nobody is told.', 'Goes to the founder first. Nothing is sent yet.', '2 entries wait on this device', 'No matches', 'Clear filters', 'Nothing is waiting for you.']
const verbs: readonly Verb[] = Object.values(VERBS)
const MAPS: readonly (readonly [string, StateMap])[] = [['Booking', booking], ['Proposal', proposal], ['Content piece', reviewItem]]
const Part = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => <section aria-labelledby={id} className="flex flex-col gap-s3"><h2 id={id} className="text-heading">{title}</h2>{children}</section>
const Pair = ({ name, text }: { name: string; text: string }) => <li className="grid grid-cols-1 items-baseline gap-s1 border-b border-line py-s3 md:grid-cols-3"><span className="text-label">{name}</span><span className="text-body text-ink-2 md:col-span-2">{text}</span></li>
export default defineStories({
  id: 'foundations/kit/voice', layer: 'foundations', covers: [],
  do: ['Take a label from its verb, a state from its map, a time and a number from their helpers.', 'Say the same thing with the same words everywhere.'],
  dont: ['Never write a confirm by hand: it is what the server says will happen.', 'Never an error without what to do next.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <Part id="how" title="How we write"><ul className="flex flex-col">{RULES.map(([name, text]) => <Pair key={name} name={name} text={text} />)}</ul></Part>
          <Part id="not" title="Never"><ul className="grid grid-cols-1 gap-s2 md:grid-cols-2">{NEVER.map((t) => <li key={t} className="flex items-center gap-s2 text-body text-ink-2"><Glyph icon="x" size="row" />{t}</li>)}</ul></Part>
          <Part id="times" title="Times and numbers"><ul className="flex flex-col">
            <Pair name="Gone by" text={[past('2026-11-30T10:01:00Z', NOW), past('2026-11-30T05:30:00Z', NOW), past('2026-11-29T12:10:00Z', NOW), past('2026-11-26T13:00:00Z', NOW), past('2025-11-27T12:00:00Z', NOW)].join(', ')} />
            <Pair name="To come" text={[due('2026-11-30T10:45:00Z', NOW)?.text, due('2026-11-30T16:00:00Z', NOW)?.text, due('2026-12-01T06:00:00Z', NOW)?.text, due('2026-12-13T08:00:00Z', NOW)?.text].join(', ')} />
            <Pair name="Waiting" text={[age('2026-11-28T08:00:00Z', null, NOW)?.text, age('2026-11-22T08:00:00Z', null, NOW)?.text, age(null, '2026-11-30T07:00:00Z', NOW)?.text].join(', ')} />
            <Pair name="In full" text={full('2026-11-27T12:10:00Z') ?? ''} />
            <Pair name="Numbers" text={[compact(9_940), compact(12_480), compact(1_680_000), percent(4.2, 'engagement'), `${MINUS}3.0%`].join(', ')} />
          </ul></Part>
          <Part id="errors" title="What went wrong"><ul className="flex list-disc flex-col gap-s2 ps-s5 text-body">{ERRORS.map((t) => <li key={t}>{t}</li>)}</ul></Part>
          <Part id="asked" title="Around a press"><ul className="flex list-disc flex-col gap-s2 ps-s5 text-body">{ASKED.map((t) => <li key={t}>{t}</li>)}</ul></Part>
          <Part id="states" title="States"><div className="grid grid-cols-1 gap-s5 md:grid-cols-3">{MAPS.map(([name, map]) => <div key={name} className="flex flex-col gap-s2"><h3 className="text-label">{name}</h3><ul className="flex flex-col gap-s1">{map.order.map((k) => <li key={k} className="flex items-center gap-s2 text-small text-ink-2"><Glyph icon={map.states[k]?.icon ?? 'circleQuestionMark'} size="glyph" weight="medium" />{map.states[k]?.label}</li>)}</ul></div>)}</div></Part>
          <Part id="verbs" title={`Every verb: ${verbs.length}`}><p className="text-small text-ink-2">On the button, while it runs, and in the receipt.</p><ul className="grid grid-cols-1 gap-x-s5 md:grid-cols-2">{Object.entries<Verb>(VERBS).map(([id, v]) => <li key={id} className="grid grid-cols-3 items-center gap-s2 border-b border-line py-s2 text-small"><span className="flex min-w-0 items-center gap-s2 text-label"><Glyph icon={v.icon} size="row" weight="medium" /><span className="truncate">{v.label}</span></span><span className="truncate text-ink-3">{v.working}</span><span className="truncate text-ink-2">{v.done}</span></li>)}</ul></Part>
        </div>
      ),
    },
  },
})
