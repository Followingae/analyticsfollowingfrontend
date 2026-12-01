'use client'
import type { Ref, SyntheticEvent } from 'react'
import { cva } from 'class-variance-authority'
import { cn } from '@/platform/lib/cn'
import { ours } from '@/platform/lib/image'
import { lettersOf, setOf } from './store-image.pure'
import type { StoreImageProps } from './store-image.types'

const box = cva('relative inline-grid shrink-0 place-items-center overflow-hidden bg-fill align-middle text-ink-2 @container', {
  variants: { form: { person: 'rounded-full', organisation: 'rounded-[25%]', plain: '' } },
  defaultVariants: { form: 'plain' },
})
const picture = cva('absolute inset-0 size-full opacity-0 transition-opacity dur-fast ease-standard data-[loaded=true]:opacity-100', {
  variants: { fit: { cover: 'object-cover', contain: 'object-contain' } },
  defaultVariants: { fit: 'cover' },
})
const give = (ref: Ref<HTMLImageElement> | undefined, el: HTMLImageElement | null): void => {
  if (typeof ref === 'function') ref(el)
  else if (ref) ref.current = el
}
/** A picture that arrived is shown. */
const shown = (el: HTMLImageElement): void => { el.dataset.loaded = 'true' }
/** A picture that did not arrive is taken away, and the box says in words what it would have shown. */
const gone = (el: HTMLImageElement, alt: string): void => {
  el.hidden = true
  if (alt !== '') { el.parentElement?.setAttribute('role', 'img'); el.parentElement?.setAttribute('aria-label', alt) }
}

/** A box on fill with the initials in it and, over them, the picture once it has arrived whole. An address that is not ours, an address that fails
 *  and no address at all leave the initials. Nothing is remembered between two draws: a new address is a new box. */
export function StoreImage({ src, set, alt, name = null, form = 'plain', fit = 'cover', className, ref, onLoad, onError, loading = 'lazy', decoding = 'async', draggable = false, ...props }: StoreImageProps) {
  const address = ours(src), letters = lettersOf(name, form)
  // A picture that was complete before this code ran never tells: it is asked once, when its element is there.
  const seen = (el: HTMLImageElement | null): void => {
    if (el?.complete && el.naturalWidth > 0) shown(el)
    give(ref, el)
  }
  const loaded = (e: SyntheticEvent<HTMLImageElement>): void => { shown(e.currentTarget); onLoad?.(e) }
  const failed = (e: SyntheticEvent<HTMLImageElement>): void => { gone(e.currentTarget, alt); onError?.(e) }
  return (
    <span key={address ?? ''} data-form={form} {...(address === null && alt !== '' ? { role: 'img', 'aria-label': alt } : {})} className={cn(box({ form }), className)}>
      {letters === '' ? null : <span aria-hidden="true" className="text-[length:38cqi] font-medium leading-none">{letters}</span>}
      {address === null ? null : <img {...props} ref={seen} src={address} srcSet={setOf(set)} alt={alt} loading={loading} decoding={decoding} draggable={draggable} onLoad={loaded} onError={failed} className={picture({ fit })} />}
    </span>
  )
}
