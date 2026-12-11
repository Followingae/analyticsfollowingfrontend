'use client'

import { Clapperboard, GalleryHorizontalEnd, Image as ImageIcon, Smartphone } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Format } from '@/services/ssPlanner'

/** One colour per format, from the .ss tone tokens (light and dark). */
export const FORMAT_VAR: Record<Format, string> = { reel: 'var(--reel)', carousel: 'var(--car)', post: 'var(--post)', story: 'var(--story)' }
export const FORMAT_INK: Record<Format, string> = { reel: 'var(--reel-t)', carousel: 'var(--car-t)', post: 'var(--post-t)', story: 'var(--story-t)' }

export function FormatDot({ type, className }: { type: Format; className?: string }) {
  return <span aria-hidden="true" className={cn('inline-block size-2.5 shrink-0 rounded-full', className)} style={{ background: FORMAT_VAR[type] }} />
}

/** The format's own icon, for a planned post that has no image yet. */
export function FormatIcon({ type, className }: { type: Format; className?: string }) {
  const I = type === 'reel' ? Clapperboard : type === 'carousel' ? GalleryHorizontalEnd : type === 'story' ? Smartphone : ImageIcon
  return <I aria-hidden="true" className={className} strokeWidth={2} />
}
