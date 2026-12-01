import type { ReactNode } from 'react'
import type { DefaultValues, FieldValues, UseFormReturn } from 'react-hook-form'
import type * as z from 'zod/mini'
import type { Outcome } from '@/platform/data/act'
export interface FormOptions<I extends FieldValues, O extends FieldValues> {
  schema: z.core.$ZodType<O, I>
  defaults: DefaultValues<I>
  /** changed holds only the fields the person touched; nothing else is ever sent. draft: one key per draft, for GoOptions.idem. Throws ApiError to put its fields on theirs.
   *  The baseline moves only for done, submitted and held. After busy, cancelled and not-done what was typed is exactly as it was. */
  submit: (changed: Partial<O>, all: O, draft: string) => Promise<Outcome>
}
export interface FpForm<I extends FieldValues> {
  form: UseFormReturn<I, unknown, FieldValues>
  submit: () => Promise<Outcome | null>
  dirty: number
  errors: number
  saving: boolean
  /** What the server refused that belongs to no field of this form: an InlineAlert, never only a toast. */
  refusal: string | null
  /** 409: what it is now, and the two choices. */
  conflict: { current: unknown; keepMine: () => void; takeTheirs: () => void } | null
  reset: () => void
}
export type UseFpForm = <I extends FieldValues, O extends FieldValues>(o: FormOptions<I, O>) => FpForm<I>
export interface FieldProps { name: string; label: string; help?: string; optional?: true; why?: string; layout?: 'stacked' | 'side' | 'inline'; children: ReactNode }
/** The form element around the fields of one useFpForm: it gives them their values by name, draws what the server refused that belongs to no field,
 *  and marks itself while something is unsaved. page: Ctrl+S saves and a SaveBar stands under it. dialog: the buttons are the dialog's. inline: one field. */
export interface FormProps<I extends FieldValues> { of: FpForm<I>; /** Its accessible name: "Campaign". */ label: string; kind?: 'page' | 'dialog' | 'inline'; children: ReactNode }
