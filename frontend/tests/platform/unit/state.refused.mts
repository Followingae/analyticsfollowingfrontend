/* Never run. The type check is the test: each line below must be refused, and a line that is not refused fails the gate as an unused mark.
   Every call is whole except for the one thing that is wrong in it, so nothing else can be the reason. */
import { defineStates, movesOf, type Owner, type StateDef, type Tone } from '@/platform/state/define'
import { booking } from '@/platform/state/maps/booking.map'
import { mapFor } from '@/platform/state/registry'
import { verbOf, type Verb } from '@/platform/state/verb'

const done = { label: 'Done', tone: 'good', icon: 'circleCheck', owner: ['nobody'], next: null, moves: {}, end: true } as const
const open = { label: 'Open', tone: 'info', icon: 'circleDot', owner: ['talent'], next: 'markDone' } as const
const verb = { label: 'Open', working: 'Opening', done: 'Opened', icon: 'arrowUpRight', ask: 'none', group: 'open', act: null } as const

export const right = defineStates({ entity: 'sample', order: ['open', 'done'], states: { open: { ...open, moves: { done: 'markDone' } }, done }, from: { open: 'open', done: 'done', raw: 'done' } })
export const rightForAClient = defineStates({ entity: 'sample', brand: true, order: ['done'], states: { done: { ...done, brand: null } }, from: { done: 'done' } })
export const rightVerb: Verb = verb

// @ts-expect-error a move to a state the map does not have
export const moveTo = defineStates({ entity: 'sample', order: ['open', 'done'], states: { open: { ...open, moves: { gone: 'markDone' } }, done }, from: { open: 'open', done: 'done' } })
// @ts-expect-error a move through a verb that is not in the list
export const moveBy = defineStates({ entity: 'sample', order: ['open', 'done'], states: { open: { ...open, moves: { done: 'finishIt' } }, done }, from: { open: 'open', done: 'done' } })
// @ts-expect-error a list of verbs with one verb in it
export const moveList = defineStates({ entity: 'sample', order: ['open', 'done'], states: { open: { ...open, moves: { done: ['markDone'] } }, done }, from: { open: 'open', done: 'done' } })
// @ts-expect-error a next step that is not in the list
export const next = defineStates({ entity: 'sample', order: ['done'], states: { done: { ...done, next: 'finishIt' } }, from: { done: 'done' } })
// @ts-expect-error a raw value that means no state of the map
export const meaning = defineStates({ entity: 'sample', order: ['done'], states: { done }, from: { done: 'finished' } })
// @ts-expect-error a lane that is no state of the map
export const lane = defineStates({ entity: 'sample', order: ['done', 'gone'], states: { done }, from: { done: 'done' } })
// @ts-expect-error a map a client may see, with a state that has no word for them
export const noWord = defineStates({ entity: 'sample', brand: true, order: ['done'], states: { done }, from: { done: 'done' } })
// @ts-expect-error a word for a client in a map that is not theirs
export const theirWord = defineStates({ entity: 'sample', order: ['done'], states: { done: { ...done, brand: 'Done' } }, from: { done: 'done' } })
// @ts-expect-error a state without an owner
export const noOwner = defineStates({ entity: 'sample', order: ['done'], states: { done: { ...done, owner: [] } }, from: { done: 'done' } })
// @ts-expect-error a glyph that is not in the list
export const glyph: StateDef<'done'> = { ...done, icon: 'rainbow' }
// @ts-expect-error a tone that does not exist
export const tone: Tone = 'lime'
// @ts-expect-error an owner that does not exist
export const owner: Owner = 'anybody'
// @ts-expect-error the least that is asked has five words
export const ask: Verb = { ...verb, ask: 'sometimes' }
// @ts-expect-error a group of the menu that does not exist
export const group: Verb = { ...verb, group: 'other' }
// @ts-expect-error a reason is needed or it is not said at all
export const why: Verb = { ...verb, why: 'Why', whyNeeded: false }
// @ts-expect-error a verb that is not in the list
export const unknownVerb = (): Verb => verbOf('finishIt')
// @ts-expect-error a state the map does not have
export const unknownState = () => movesOf(booking, 'arrived')
// @ts-expect-error a word from the server may name a map nobody knows
export const unknownMap = (word: string): string => mapFor(word).entity
