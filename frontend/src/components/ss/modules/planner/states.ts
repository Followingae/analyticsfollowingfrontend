/**
 * Content Planner review states, registered into the shared review registry when the planner
 * loads (kept here so the shared registry file stays with its owner). Open any with
 * /planner?state=<name>&review=1&fixtures=1.
 */
import { REVIEW_REGISTRY } from '../../review/registry'

REVIEW_REGISTRY.planner = {
  label: 'Content Planner', path: '/planner',
  states: [
    { name: 'no_instagram', label: 'No Instagram connected' },
    { name: 'setup_start', label: 'Setup not started' },
    { name: 'countries', label: 'Setup: countries' },
    { name: 'moments', label: 'Setup: moments being found' },
    { name: 'selling', label: 'Setup: what you sell, read from Instagram' },
    { name: 'selling_website', label: 'Setup: no Instagram, read the website' },
    { name: 'preview', label: 'Setup: what worked, with live preview' },
    { name: 'out_of_credits', label: 'Setup: out of credits at review' },
    { name: 'drafting', label: 'Drafting in progress' },
    { name: 'draft_failed', label: 'Draft failed' },
    { name: 'empty_week', label: 'Empty week' },
    { name: 'ready', label: 'Plan ready' },
    { name: 'ideas', label: 'Ideas, editorial' },
  ],
}

export const PLANNER_SETUP_STATE: Record<string, { step: string; extra?: string }> = {
  countries: { step: 'Countries' }, moments: { step: 'Moments' }, selling: { step: 'What you sell' },
  selling_website: { step: 'What you sell', extra: 'noig' }, preview: { step: 'What worked' },
  out_of_credits: { step: 'Review', extra: 'credits' }, drafting: { step: 'Review', extra: 'go' }, draft_failed: { step: 'Review', extra: 'fail' },
}
