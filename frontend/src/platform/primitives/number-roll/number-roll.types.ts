import type { NumberFlowElement, NumberFlowProps } from '@number-flow/react'
import type { ReactNode, Ref } from 'react'

/** A number whose digits roll to its next value, each on its own wheel. Everything the engine takes is forwarded.
 *  value: the number itself, never a text. format and locales: how it is written, the caller's rule. animated: false swaps without rolling.
 *  A sign that must never roll (money) stands outside, as an element beside it. */
export type NumberRollProps = NumberFlowProps & { ref?: Ref<NumberFlowElement> }
/** Numbers that change together and roll as one. */
export interface NumberRollGroupProps { children: ReactNode }
