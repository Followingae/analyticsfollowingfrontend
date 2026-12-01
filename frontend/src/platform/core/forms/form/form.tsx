'use client'
import { useForm, type FieldValues } from 'react-hook-form'
import { Stub } from '@/platform/core/feedback/stub'
import type { FormOptions, FormProps, FpForm } from './form.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
/** Not built yet: the fields are held, nothing is checked and nothing is sent. submit answers null. */
export function useFpForm<I extends FieldValues, O extends FieldValues>(o: FormOptions<I, O>): FpForm<I> {
  const form = useForm<I, unknown, FieldValues>({ defaultValues: o.defaults })
  return { form, submit: () => Promise.resolve(null), dirty: 0, errors: 0, saving: false, refusal: null, conflict: null, reset: () => form.reset() }
}
export function Form<I extends FieldValues>({ children }: FormProps<I>) {
  return <Stub name="Form" size="panel" parts={['refusal', 'fields']}>{children}</Stub>
}
