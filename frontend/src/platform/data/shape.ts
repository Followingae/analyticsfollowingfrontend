import * as z from 'zod/mini'
import { KINDS, type Kind } from '@/platform/lib/entity'

/** On every row and record: what this person may do with it, where it differs from what they may do anywhere. Spread into the schema. */
export const allowed = { can: z.optional(z.record(z.string(), z.string())), blocked: z.optional(z.record(z.string(), z.string())), mine: z.optional(z.nullable(z.boolean())) }
export const Ref = z.object({ kind: z.enum(KINDS as [Kind, ...Kind[]]), id: z.string(), name: z.string(), image: z.optional(z.nullable(z.string())), parent: z.optional(z.nullable(z.string())) })
/** Whole fils. null: unknown, or not for this person. Both draw nothing. */
export const Cents = z.optional(z.nullable(z.int()))
const maybe = z.optional(z.nullable(z.string()))
/** One side of the money of a press, sent only to whoever may see it. total_cents stands in exactly one part: the amount the press is about. */
const Part = z.object({ total_cents: Cents, from_cents: Cents, to_cents: Cents, from_pct: z.optional(z.nullable(z.number())), to_pct: z.optional(z.nullable(z.number())), lines: z.optional(z.array(z.object({ label: z.string(), cents: z.int() }))) })
const To = z.object({ name: z.string(), address: z.string(), channel: z.optional(z.string()), role: maybe, warn: maybe })
/** Exactly what would go. html is the email as it is sent, files are what is attached, goes_at is set when quiet hours hold it, already says who was asked before. */
const Message = z.object({ to: z.array(To), from: maybe, subject: maybe, body: maybe, html: maybe, after: maybe, goes_at: maybe, files: z.optional(z.array(z.object({ name: z.string(), type: z.string(), size: z.number(), url: maybe }))), already: z.optional(z.array(z.object({ name: z.string(), at: z.string() }))) })
const common = { title: z.string(), flags: z.array(z.string()), message: z.optional(z.nullable(Message)), readings: z.optional(z.array(z.object({ was: z.enum(['gone', 'changed', 'kept']), text: z.string() }))), version: z.nullable(z.string()), confirm: z.nullable(z.string()), confirm_required: z.boolean() }
const words = z.record(z.string(), z.unknown())
/** What the server shows before an action: POST <the action's address>/preview, and the body of a 409. confirm is the fingerprint of all of it.
 *  before and after hold only what would change: a key is the label a person reads, a value is a Word of confirm-spec. Never an amount: that is money. */
export const Card = z.object({
  ...common, action: z.optional(z.string()), before: words, after: words, money: z.optional(z.nullable(z.object({ cost: z.optional(Part), sell: z.optional(Part), margin: z.optional(Part), own: z.optional(Part) }))),
  evidence: z.optional(z.array(z.object({ label: z.string(), kind: z.string(), id: z.string() }))),
})
export type Card = z.infer<typeof Card>
/** A brand's card has no before, no after and no side of ours: they are not named here, so they are dropped before anything can draw them. */
export const BrandCard = z.object({ ...common, money: z.optional(z.nullable(z.object({ own: z.optional(Part) }))) })
export const asCard = (c: z.infer<typeof BrandCard>): Card => ({ ...c, before: {}, after: {} })
