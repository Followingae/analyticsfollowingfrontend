import type { Ref } from 'react'
import type { ControlProps } from '@/platform/core/forms/field'

/** Several lines of text: three at least, growing with what is typed up to twelve. Ctrl+Enter submits. */
export interface TextareaProps extends ControlProps<string> {
  /** autosize: grows with its text. fixed: stays at `rows`. */
  form?: 'autosize' | 'fixed'
  rows?: number
  /** The most characters it may hold. A count is drawn only with one, and turns warn near it and bad over it. */
  limit?: number | null
  placeholder?: string
  ref?: Ref<HTMLTextAreaElement>
}
