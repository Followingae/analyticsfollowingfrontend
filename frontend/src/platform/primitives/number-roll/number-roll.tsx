'use client'
import NumberFlow, { NumberFlowGroup } from '@number-flow/react'
import { cn } from '@/platform/lib/cn'
import { useCalm } from '@/platform/lib/motion/calm'
import { DUR, EASE } from '@/platform/lib/motion/tokens'
import type { NumberRollGroupProps, NumberRollProps } from './number-roll.types'

const curve = (c: readonly number[]): string => `cubic-bezier(${c.join(', ')})`
/** The wheels and the width travel as things that arrive; a digit that comes or goes fades as things that change in place. */
const TRAVEL: EffectTiming = { duration: DUR.slow * 1000, easing: curve(EASE.emphasis) }
const FADE: EffectTiming = { duration: DUR.fast * 1000, easing: curve(EASE.standard) }

/** The only door to the rolling engine. Digits of one width, so nothing beside the number moves while it rolls.
 *  The engine animates inside a shadow root, where the stylesheet cannot stop it: the person's own switch is read here and wins over `animated`. */
export function NumberRoll({ className, animated, ...props }: NumberRollProps) {
  const calm = useCalm()
  return <NumberFlow transformTiming={TRAVEL} spinTiming={TRAVEL} opacityTiming={FADE} {...props} animated={calm ? false : animated} className={cn('tabular-nums', className)} />
}
/** Around numbers that change in one draw: they start and land together. */
export function NumberRollGroup({ children }: NumberRollGroupProps) {
  return <NumberFlowGroup>{children}</NumberFlowGroup>
}
