import { cva } from 'class-variance-authority'

/* The look of a menu, written once: the menu that opens from a button and the one that opens at the pointer are the same panel and the same rows. */
const PANEL = [
  'z-popover min-w-[13.75rem] max-w-[17.5rem] overflow-x-hidden overflow-y-auto rounded-card border border-line bg-overlay p-s1 text-body text-ink shadow-e2 outline-none [--fp-ground:var(--fp-overlay)]',
  'data-[state=open]:animate-[fp-pop_var(--fp-d-fast)_var(--fp-ease-emphasis)] data-[state=closed]:animate-[fp-fade-out_var(--fp-d-instant)_var(--fp-ease-standard)_forwards]',
  // Under 48rem the mark data-fp-sheet moves it to the bottom edge (foundations/scope.css): as wide as the window, over a light scrim, above the home indicator.
  'max-md:w-full max-md:max-w-none max-md:max-h-[80dvh] max-md:rounded-b-none max-md:rounded-t-sheet max-md:border-x-0 max-md:border-b-0 max-md:p-s2 max-md:pb-[max(var(--fp-s2),env(safe-area-inset-bottom))]',
  'max-md:shadow-[0_0_0_100vmax_var(--fp-scrim-sheet)] max-md:data-[state=open]:animate-[fp-sheet-up_var(--fp-d-slow)_var(--fp-ease-emphasis)] max-md:data-[state=closed]:animate-[fp-sheet-up-out_var(--fp-d-base)_var(--fp-ease-standard)_forwards]',
].join(' ')
// The row under the pointer or the keys carries the hover layer; the ring stays for the keyboard and is turned inwards, because the panel clips.
// aria-disabled greys a row that is disabled and one that is only blocked for now; only the disabled one stops hearing the pointer.
const ROW = 'relative flex min-h-[2.125rem] cursor-default select-none items-center gap-s2 rounded-control px-s2 py-[0.375rem] text-body focus-inset data-[highlighted]:bg-[image:linear-gradient(var(--fp-layer-hover),var(--fp-layer-hover))] aria-disabled:text-ink-3 data-[disabled]:pointer-events-none coarse:min-h-11 max-md:min-h-12 max-md:px-s3'

/** One row of a menu. destructive: what cannot be taken back, in the ink of the bad tone. */
export const menuItem = cva(ROW, { variants: { kind: { plain: 'text-ink', destructive: 'text-tone-bad-ink' } }, defaultVariants: { kind: 'plain' } })
/** The parts of a menu that have one look. */
export const menuClass = {
  panel: PANEL,
  /** A row that is ticked or chosen: its mark stands in the gap at its start. */
  choice: `${ROW} ps-s6 text-ink max-md:ps-s7`,
  indicator: 'absolute start-s2 inline-flex size-4 items-center justify-center max-md:start-s3',
  /** A row that opens a second panel. */
  opener: `${ROW} text-ink data-[state=open]:bg-[image:linear-gradient(var(--fp-layer-hover),var(--fp-layer-hover))]`,
  label: 'px-s2 py-s1 text-caption text-ink-3 max-md:px-s3',
  separator: '-mx-s1 my-s1 h-px bg-line max-md:-mx-s2',
} as const
