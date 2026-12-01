import * as z from 'zod/mini'
import { allowed, Cents, Ref } from '@/platform/data/shape'

const maybe = z.optional(z.nullable(z.string())), State = z.object({ map: z.string(), value: z.string() })
/** A fact is text, a time or an amount with its side. An amount never stands in a text. */
const Fact = z.union([
  z.object({ label: z.string(), value: z.string() }),
  z.object({ label: z.string(), at: z.string() }),
  z.object({ label: z.string(), cents: z.pipe(Cents, z.transform((v): number | null => v ?? null)), side: z.enum(['cost', 'sell', 'margin', 'payout', 'own']) }),
])
export const Peek = z.object({ ...allowed, ref: Ref, state: z.nullable(z.object({ map: z.string(), value: z.nullable(z.string()), late: z.optional(z.boolean()) })), facts: z.array(Fact), media: z.optional(z.array(z.string())) })
const Found = z.object({ ...Ref.shape, meta: maybe, state: z.optional(z.nullable(State)) })
export const Groups = z.array(z.object({ label: z.string(), rows: z.array(z.pipe(Found, z.transform(({ meta, state, ...ref }) => ({ ...ref, ...(meta ? { meta } : {}), ...(state ? { state } : {}) })))) }))
export const Labels = z.array(z.object({ id: z.string(), name: z.string() }))
const Row = z.object({ id: z.string(), name: z.string(), screen: z.string(), query: z.string(), own: z.boolean(), shared: z.boolean(), is_default: z.boolean() })
/** The one name that differs: the port says isDefault, the server is_default. */
export const View = z.pipe(Row, z.transform(({ is_default, ...v }) => ({ ...v, isDefault: is_default })))
export const Views = z.array(View)
export const Counts = z.record(z.string(), z.number())
export const Here = z.object({ people: z.array(z.object({ id: z.string(), name: z.string(), image: maybe })) })
