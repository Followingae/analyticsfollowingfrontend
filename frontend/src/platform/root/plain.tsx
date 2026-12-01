'use client'
import { Component, type MouseEvent, type ReactNode } from 'react'

/** What the roots draw before the shell's own components exist: a sentence, a link, a button, without a look of their own. */
interface LinkProps { href: string; current?: boolean; /** Left out: the browser opens the address itself. Given: a plain press goes through the router, every other press stays the browser's. */ onGo?: ((href: string) => void) | undefined; children: ReactNode }
export function PlainLink({ href, current = false, onGo, children }: LinkProps) {
  const press = (e: MouseEvent) => { if (onGo === undefined || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); onGo(href) }
  return <a href={href} onClick={press} aria-current={current ? 'page' : undefined} className="flex w-fit min-h-control items-center gap-s2 rounded-control px-s3 text-body text-ink state-layer">{children}</a>
}
export function PlainButton({ onPress, children }: { onPress: () => void; children: ReactNode }) {
  return <button type="button" onClick={onPress} className="flex w-fit min-h-control items-center rounded-control border border-line-strong px-s4 text-label text-ink state-layer">{children}</button>
}
/** The first stop of the page. It goes to the page's own region, whatever stands around it. */
export function SkipLink() { return <a href="#fp-main" className="sr-only focus-visible:not-sr-only">Skip to the page</a> }
/** Instead of a page: what is the matter, and the one thing that can be done about it. */
export function PlainNotice({ title, line, children }: { title: string; line?: string | undefined; children?: ReactNode }) {
  return (
    <section role="alert" className="flex flex-col items-start gap-s4 p-inset-page">
      <h1 className="text-title text-ink">{title}</h1>
      {line === undefined ? null : <p className="text-body text-ink-2">{line}</p>}
      {children}
    </section>
  )
}
/** A session that ended while a page was open. The page stays above it as it is, with everything that was typed. */
export function SignedOut({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div role="alert" className="sticky bottom-0 z-float flex flex-wrap items-center gap-s4 border-t border-line bg-surface p-inset-panel">
      <p className="text-body text-ink">Your session has ended. Sign in again in another tab and come back: what you typed is still here.</p>
      <PlainButton onPress={onSignIn}>Open the sign-in page</PlainButton>
    </div>
  )
}
/** While the person is not known yet: nothing of the page, and a word for whoever does not see it. */
export function PlainWait() { return <div role="status" aria-busy="true" className="min-h-dvh"><span className="sr-only">Loading</span></div> }
interface BoundaryProps { /** Another value starts again: the page, or the record. */ of: string; onBroken: (line: string) => void; children: ReactNode }
/** The nearest one stands in for a part that breaks while it is drawn. What is around it stays. */
export class Boundary extends Component<BoundaryProps, { broken: boolean; of: string }> {
  override state = { broken: false, of: this.props.of }
  static getDerivedStateFromError() { return { broken: true } }
  static getDerivedStateFromProps(next: BoundaryProps, now: { broken: boolean; of: string }) { return next.of === now.of ? null : { broken: false, of: next.of } }
  override componentDidCatch(e: unknown) { this.props.onBroken(e instanceof Error ? `${e.name}: ${e.message}` : 'Something was thrown that is not an error.') }
  override render() {
    return this.state.broken ? <PlainNotice title="This page could not be drawn" line="Nothing was lost. Try again, or open another page."><PlainButton onPress={() => this.setState({ broken: false })}>Try again</PlainButton></PlainNotice> : this.props.children
  }
}
