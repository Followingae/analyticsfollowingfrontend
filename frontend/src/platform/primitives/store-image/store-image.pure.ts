import { ours } from '@/platform/lib/image'
import { initials } from '@/platform/lib/text.pure'
import type { StoreImageProps, StoreImageSource } from './store-image.types'

/** What stands behind a picture: first and last initial for a person, the first letter for an organisation, nothing for a plain picture or without a name. */
export function lettersOf(name: string | null | undefined, form: NonNullable<StoreImageProps['form']>): string {
  if (form === 'plain' || name === null || name === undefined) return ''
  const all = initials(name)
  return form === 'organisation' ? Array.from(all)[0] ?? '' : all
}
/** The other widths as the element takes them, ours only, narrowest first, each width once. Undefined when none is left. */
export function setOf(set: readonly StoreImageSource[] | undefined): string | undefined {
  const seen = new Set<number>(), kept: StoreImageSource[] = []
  for (const s of [...(set ?? [])].sort((a, b) => a.width - b.width)) {
    const src = ours(s.src)
    if (src === null || !Number.isInteger(s.width) || s.width <= 0 || seen.has(s.width) || /[\s,]/.test(src)) continue
    seen.add(s.width)
    kept.push({ src, width: s.width })
  }
  return kept.length === 0 ? undefined : kept.map((s) => `${s.src} ${s.width}w`).join(', ')
}
