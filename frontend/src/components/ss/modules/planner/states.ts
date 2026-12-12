/**
 * Content Planner review states. Registered in src/components/ss/review/registry.ts once ss-engine
 * lands it; until then this list is the source for the reviewer links.
 */
export const PLANNER_STATES = [
  { key: 'no-instagram', label: 'No Instagram connected', url: '/planner?state=no-instagram' },
  { key: 'setup', label: 'Setup not started', url: '/planner?state=setup' },
  { key: 'setup-steps', label: 'Setup, what worked step', url: '/planner/new?step=What%20worked' },
  { key: 'drafting', label: 'Drafting in progress', url: '/planner/new?go=1' },
  { key: 'draft-failed', label: 'Draft failed', url: '/planner/new?go=1 (then Cancel: the stopped panel)' },
  { key: 'empty-week', label: 'Empty week', url: '/planner?at=2027-06-07' },
  { key: 'ready', label: 'Plan ready', url: '/planner' },
  { key: 'ideas', label: 'Ideas with creators', url: '/planner?view2=ideas' },
  { key: 'credits', label: 'Out of credits', url: '/planner/new?step=Review&state=credits' },
] as const
