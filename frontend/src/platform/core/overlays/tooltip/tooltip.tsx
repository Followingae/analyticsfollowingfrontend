'use client'
import type { TooltipProps, TooltipProviderProps } from './tooltip.types'

export function TooltipProvider({ children }: TooltipProviderProps) { return <>{children}</> }
export function Tooltip({ children }: TooltipProps) { return children }
