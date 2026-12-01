import type { MailFrameProps } from './mail-frame.types'

const FORM = { tall: 'aspect-[4/5]', wide: 'aspect-video' } as const
const page = (html: string): string => `<!doctype html><html lang="en"><head><meta charset="utf-8"><base target="_blank"></head><body>${html}</body></html>`
/** An email drawn in its own frame, for the stories of emails and the preview of a confirm. The frame runs no script and can open nothing by itself,
 *  so it is left out of the tab order: nothing in it can be pressed. */
export function MailFrame({ subject, from, to, html, form = 'tall' }: MailFrameProps) {
  return (
    <article aria-label={subject} className="flex w-full max-w-(--fp-w-thread) flex-col overflow-hidden rounded-card border border-line bg-surface">
      <dl className="grid grid-cols-1 gap-s1 border-b border-line p-inset-panel text-small">
        <div className="flex gap-s2"><dt className="shrink-0 text-ink-3">From</dt><dd className="min-w-0 truncate type-handle" dir="ltr">{from}</dd></div>
        <div className="flex gap-s2"><dt className="shrink-0 text-ink-3">To</dt><dd className="min-w-0 truncate type-handle" dir="ltr">{to.join(', ')}</dd></div>
        <div className="flex gap-s2"><dt className="shrink-0 text-ink-3">Subject</dt><dd className="min-w-0 text-ink"><span dir="auto" data-fp-user="">{subject}</span></dd></div>
      </dl>
      <iframe title={`Email: ${subject}`} sandbox="" tabIndex={-1} srcDoc={page(html)} className={`w-full bg-plate ${FORM[form]}`} />
    </article>
  )
}
