/**
 * State review mode. Any module page opened with ?state=<name> renders that state from fixtures;
 * ?review=1 also shows the floating "Review states" switcher (ReviewSwitcher, mounted by SsPage).
 *
 * To add a module: add an entry below (path + states), then in the module read
 * `useReviewState()` and, when it returns one of your names, render that state from fixtures
 * without calling the server.
 */
import * as React from 'react'

export interface ReviewState { name: string; label: string }
export interface ReviewModule { label: string; path: string; states: ReviewState[] }

export const REVIEW_REGISTRY: Record<string, ReviewModule> = {
  account: {
    label: 'Account Intelligence', path: '/intelligence',
    states: [
      { name: 'not_connected', label: 'Not connected' },
      { name: 'public_posts', label: 'No Business account (public posts)' },
      { name: 'personal_account', label: 'Personal account, switch to Business' },
      { name: 'ig_denied', label: 'Instagram login cancelled' },
      { name: 'reading', label: 'Connecting, reading posts' },
      { name: 'not_found', label: 'Wrong handle (not found)' },
      { name: 'private', label: 'Private account' },
      { name: 'read_failed', label: 'Read failed, retry' },
      { name: 'out_of_credits', label: 'Out of credits' },
      { name: 'connected', label: 'Connected, with findings' },
      { name: 'connected_thin', label: 'Connected, too few posts for findings' },
      { name: 'audit_no_peers', label: 'Audit, no peer brands to benchmark' },
      { name: 'audit_thin', label: 'Audit, no collabs or fans yet' },
      { name: 'audit_prices_hidden', label: 'Audit, prices hidden for this team' },
      { name: 'audit_pending', label: 'Audit, still building' },
      { name: 'audit_missing', label: 'Audit, report made before the audit' },
      { name: 'shortlist_open', label: 'Finding opened as a shortlist' },
      { name: 'shortlist_sent', label: 'Pricing request sent' },
      { name: 'shortlist_empty', label: 'Shortlist with no fit (team sources)' },
    ],
  },
  competitors: {
    label: 'Competitors', path: '/competitors',
    states: [
      { name: 'no_competitors', label: 'No competitors yet' },
      { name: 'building', label: 'Building the competitor set' },
      { name: 'failed', label: 'Build failed, retry' },
      { name: 'out_of_credits', label: 'Out of credits' },
      { name: 'ready', label: 'Ready, with findings' },
      { name: 'hire', label: 'Hire their creators' },
      { name: 'hire_sheet', label: 'Hire sheet open (Get pricing)' },
    ],
  },
  mentions: {
    label: 'Free Mentions', path: '/mentions',
    states: [
      { name: 'no_mentions', label: 'No mentions yet' },
      { name: 'building', label: 'Reading posts that tag you' },
      { name: 'failed', label: 'Read failed, retry' },
      { name: 'out_of_credits', label: 'Out of credits' },
      { name: 'ready', label: 'Ready, with findings' },
      { name: 'fans_sheet', label: 'Best fans, Get pricing open' },
    ],
  },
  match: {
    label: 'Creator Match', path: '/match',
    states: [
      { name: 'building', label: 'Searching' },
      { name: 'no_results', label: 'No results' },
      { name: 'failed', label: 'Search failed, retry' },
      { name: 'out_of_credits', label: 'Out of credits' },
      { name: 'ready', label: 'Results, why each fits' },
      { name: 'pricing_sheet', label: 'Get pricing open' },
    ],
  },
}

/** The ?state value when it is one of this module's registered states, else null. */
export function useReviewState(module: string): string | null {
  const [s, setS] = React.useState<string | null>(null)
  React.useEffect(() => {
    const read = () => {
      const v = new URLSearchParams(window.location.search).get('state')
      setS(v && REVIEW_REGISTRY[module]?.states.some((x) => x.name === v) ? v : null)
    }
    read()
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [module])
  return s
}

export function reviewHref(module: string, state: string): string {
  const m = REVIEW_REGISTRY[module]
  return `${m.path}?state=${encodeURIComponent(state)}&review=1&fixtures=1`
}
