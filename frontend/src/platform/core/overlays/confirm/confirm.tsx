'use client'
import type { ConfirmHostProps, Confirms } from './confirm.types'

/** Nothing can be asked here yet, so every question is answered no. */
export const createConfirms = (): Confirms => ({ ask: () => Promise.resolve(null), subscribe: () => () => undefined, shown: () => null, answer: () => undefined })
export function ConfirmHost(_props: ConfirmHostProps) { return null }
