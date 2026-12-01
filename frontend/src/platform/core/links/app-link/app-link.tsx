import type { AppLinkProps } from './app-link.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
/** Not built yet: a plain anchor, so what is built on it already goes where it says. */
export function AppLink({ href, onWarm: _onWarm, current, newTab, children, ...rest }: AppLinkProps) {
  return <a {...rest} href={href} aria-current={current ? 'page' : undefined} target={newTab ? '_blank' : undefined} rel={newTab ? 'noreferrer' : undefined}>{children}</a>
}
