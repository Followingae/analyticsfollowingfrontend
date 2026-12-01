import type { ComponentProps } from 'react'
type Props = ComponentProps<'a'> & { href: string; prefetch?: unknown; scroll?: unknown; replace?: unknown; shallow?: unknown }
export default function Link({ prefetch: _p, scroll: _s, replace: _r, shallow: _h, ...rest }: Props) { return <a {...rest} /> }
