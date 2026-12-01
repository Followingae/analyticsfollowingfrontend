import { useSyncExternalStore } from 'react'
/** The stage's address is in ?at=: the address a screen believes it is at. The History API changes it, as in the product. */
const heard = new Set<() => void>()
let at = new URL(new URLSearchParams(location.search).get('at') ?? '/work/today', 'http://localhost')
const move = (url: string | URL | null | undefined) => { if (url) { at = new URL(String(url), at); heard.forEach((f) => f()) } }
history.pushState = (_s, _t, url) => move(url)
history.replaceState = (_s, _t, url) => move(url)
const subscribe = (f: () => void) => { heard.add(f); return () => { heard.delete(f) } }
export const usePathname = (): string => useSyncExternalStore(subscribe, () => at.pathname)
export const useSearchParams = (): URLSearchParams => new URLSearchParams(useSyncExternalStore(subscribe, () => at.search))
export const useRouter = () => ({ push: move, replace: move, prefetch: () => undefined, back: () => undefined, refresh: () => undefined })
export const useParams = () => ({})
