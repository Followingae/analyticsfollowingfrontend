/* fp/layers: who may import what. Resolves the alias, relative paths and import(), and lets a type-only import pass. */
import path from 'node:path'
import { excused, schema, where } from './where.mjs'

/** What each layer may import of src/platform, as path prefixes. '=' stands for the importer's own area folder. */
const MAY = {
  foundations: ['foundations'],
  lib: ['lib'],
  icons: ['icons', 'lib'],
  state: ['state', 'icons/map'],
  bridge: ['lib', 'bridge'],
  data: ['data', 'lib', 'state', 'bridge/http', 'bridge/store'],
  access: ['access', 'data', 'state'],
  primitives: ['primitives', 'foundations', 'lib', 'icons'],
  core: ['core', 'foundations', 'lib', 'icons', 'state', 'access', 'data', 'primitives'],
  shared: ['shared', 'core', 'lib', 'icons', 'state', 'access', 'data', 'bridge/deliverables', 'bridge/parts/creator-analytics'],
  domain: ['domain', 'shared', 'core', 'lib', 'icons', 'state', 'access', 'data', 'bridge/deliverables', 'bridge/parts'],
  messaging: ['messaging', 'domain', 'shared', 'core', 'lib', 'icons', 'state', 'access', 'data', 'bridge/deliverables'],
  brand: ['brand', 'shared', 'core', 'lib', 'icons', 'state', 'access', 'data', 'bridge/deliverables'],
  templates: ['templates', 'core', 'lib', 'icons', 'state', 'access', 'data', 'bridge/deliverables'],
  api: ['api', 'data', 'access', 'state', 'lib', 'bridge/deliverables'],
  'api/brand': ['api/brand', 'data', 'access', 'state', 'lib'],
  'api/public': ['api/public', 'data', 'access', 'state', 'lib'],
  screens: ['=', 'templates', 'messaging', 'domain', 'shared', 'core', 'api', 'lib', 'icons', 'state', 'access', 'data', 'bridge/parts', 'bridge/deliverables'],
  'brand-screens': ['=', 'templates', 'brand', 'shared', 'core', 'api/brand', 'lib', 'icons', 'state', 'access', 'data', 'bridge/parts/campaign-header'],
  'public-screens': ['=', 'templates', 'shared', 'core', 'api/public', 'lib', 'icons', 'state', 'access', 'data'],
  release: ['release', 'lib'],
  root: ['root', 'core', 'primitives', 'foundations', 'lib', 'icons', 'state', 'access', 'data', 'shell/modules'],
  'shell/console': ['shell', 'root', 'core', 'shared', 'messaging', 'primitives', 'foundations', 'lib', 'icons', 'state', 'access', 'data', 'api', 'bridge', 'switches', 'generated'],
  shell: ['shell', 'lib', 'icons', 'state', 'access', 'data', 'api', 'bridge', 'switches', 'generated'],
  'shell/outside': ['shell/modules', 'root', 'core', 'shared', 'foundations', 'lib', 'icons', 'state', 'access', 'data', 'api/brand', 'api/public', 'bridge', 'switches', 'generated/why.brand.json'],
  switches: ['switches', 'bridge/http', 'bridge/session', 'data/wire.pure'],
  slots: ['slots', 'switches', 'shared', 'brand', 'core', 'data', 'access', 'lib', 'state', 'icons/glyphs.core', 'api/brand', 'shell/brand-root', 'bridge/parts'],
  app: ['screens', 'brand-screens', 'public-screens', 'templates', 'shell', 'foundations', 'kit'],
}
/** Packages besides react. '*' is any. A name that ends in a slash and a star covers the scope. */
const CVA = 'class-variance-authority'
const PACKAGES = {
  foundations: ['next/font/local', 'react-dom'], lib: ['clsx', 'tailwind-merge'], icons: ['lucide-react'], state: [], bridge: ['*'], release: ['*'],
  data: ['@tanstack/react-query', 'zod/mini'], access: [],
  primitives: ['radix-ui', 'cmdk', 'vaul', 'react-day-picker', '@dnd-kit/*', '@number-flow/react', CVA],
  core: [CVA, '@tanstack/react-table', 'react-hook-form', '@hookform/resolvers/zod', 'zod/mini', 'next/link', 'next/dynamic'],
  shared: [CVA, 'next/dynamic'], domain: [CVA, 'next/dynamic', 'react-hook-form', 'zod/mini'], messaging: [CVA, 'next/dynamic', 'react-hook-form', 'zod/mini'],
  brand: [CVA, 'next/dynamic', 'react-hook-form', 'zod/mini'], templates: ['next/dynamic'],
  api: ['zod/mini'], 'api/brand': ['zod/mini'], 'api/public': ['zod/mini'],
  screens: ['next/dynamic'], 'brand-screens': ['next/dynamic'], 'public-screens': ['next/dynamic'],
  root: ['@tanstack/react-query'], 'shell/console': ['next/navigation', 'next/dynamic', '@tanstack/react-query', 'next-themes'],
  shell: ['next/navigation', '@tanstack/react-query'], 'shell/outside': ['next/navigation', 'next/dynamic', '@tanstack/react-query', 'next-themes'],
  switches: [], slots: [], app: ['next', 'next/*'],
}
/** Refused everywhere, whatever the layer. */
const NEVER = [/^zod$/, /^zod\/(?!mini$)/, /^recharts/, /^chart\.js/, /^apexcharts/, /^react-apexcharts/, /^axios/, /^lodash/, /^date-fns/, /^uuid$/, /^sonner$/, /^framer-motion/, /^gsap/]
/** How deep a module's folder is. Deeper than that is a file inside it. */
const DEPTH = { primitives: 2, core: 3, shared: 3, domain: 3, messaging: 3, brand: 3, templates: 2, screens: 3, 'brand-screens': 3, 'public-screens': 3 }
const UP_OK = (w) => ['state', 'icons', 'lib', 'switches'].includes(w.top) || w.p.startsWith('slots/parts/')
const under = (target, prefix) => target === prefix || target.startsWith(`${prefix}/`)

export function check(w, spec, how) {
  if (/^react(?:\/|$)/.test(spec)) return null
  const dir = path.posix.dirname(w.rel)
  let target = null, today = false
  if (spec.startsWith('@/platform/')) target = spec.slice('@/platform/'.length)
  else if (spec.startsWith('@/')) today = true
  else if (spec.startsWith('.')) {
    const at = path.posix.normalize(`${dir}/${spec}`)
    if (at.startsWith('src/platform/')) target = at.slice('src/platform/'.length)
    else if (at.startsWith('src/app/platform/') || at.startsWith('tests/platform/') || at.startsWith('scripts/platform/')) return null
    else today = true
    if (spec.startsWith('../') && !UP_OK(w)) return `Import "${spec}" by its alias (@/platform/...). A path that climbs is allowed in state, icons, lib, switches and slots/parts only.`
  }
  const layer = w.layer
  if (today) return layer === 'bridge' || layer === 'release' ? null : `"${spec}" is today's code. Only bridge and release may import it: wrap what you need in a bridge module.`
  if (target === null) {
    if (NEVER.some((r) => r.test(spec))) return `"${spec}" is not used in new code. Use zod/mini, lib/time.pure, lib/id, core/feedback/toast, lib/motion or core/charts instead.`
    const ok = [...PACKAGES[layer]]
    if (layer === 'lib' && w.name === 'address') ok.push('next/navigation')
    if (layer === 'lib' && w.p.startsWith('lib/motion/')) ok.push('motion/react-m', 'motion/react')
    if (layer === 'shared' && how === 'dynamic') ok.push('hls.js')
    if (layer === 'foundations' && spec.endsWith('.css')) return null
    return ok.some((k) => k === '*' || k === spec || (k.endsWith('/*') && spec.startsWith(k.slice(0, -1)))) ? null : `${layer} may not import the package "${spec}". Its packages: ${ok.join(', ') || 'none'}.`
  }
  target = target.replace(/\/index$/, '')
  const tseg = target.split('/'), ttop = tseg[0]
  const own = `${w.top}/${w.seg[1]}`
  const frames = w.rel.startsWith('src/app/platform/(console)/kit-frame/') && under(target, 'generated/frames')
  const allowed = frames || MAY[layer].some((a) => (a === '=' ? under(target, own) : under(target, a)))
  if (!allowed) return `${layer} may not import ${target}. It may import: ${MAY[layer].map((a) => (a === '=' ? `${own} (its own area)` : a)).join(', ')}.`
  if (layer === 'api' && (under(target, 'api/brand') || under(target, 'api/public'))) return `A team api folder may not import ${target}: what a client is sent is parsed by its own strict folder.`
  if (layer === 'shell' && /^shell\/console-/.test(target)) return `${target} is the console's own root. Only shell/console-* files import it.`
  // The team's version of each of the three fills the slots of its shared one, so it alone imports it: team-creator-card takes creator-card and no other.
  const fills = /^domain\/creators\/team-(creator-(?:card|peek|hero))\//.exec(w.p)?.[1]
  if (['screens', 'domain', 'messaging'].includes(layer) && /^shared\/creators\/creator-(?:card|peek|hero)(?:\/|$)/.test(target) && tseg[2] !== fills) return `Import domain/creators/team-${tseg[2]} instead: ${target} has empty slots that only the team's version fills.`
  const depth = DEPTH[ttop]
  if (depth !== undefined && tseg.length > depth && !(ttop === 'templates' && target === 'templates/types')) {
    const mine = w.seg.slice(0, depth).join('/') === tseg.slice(0, depth).join('/')
    if (!mine) return `Import the folder ${tseg.slice(0, depth).join('/')}, never a file inside another module.`
  }
  return null
}
const typeOnly = (node) => node.importKind === 'type' || node.exportKind === 'type' || (node.specifiers?.length > 0 && node.specifiers.every((s) => s.importKind === 'type' || s.exportKind === 'type'))

export const layers = {
  meta: { type: 'problem', schema, messages: { no: '{{why}}' } },
  create(context) {
    const w = where(context.filename)
    const tell = (node, why) => context.report({ node, messageId: 'no', data: { why } })
    const ref = {
      ImportSpecifier(node) { if (node.imported.name === 'forwardRef') tell(node, 'forwardRef is not used: ref is a prop of a function component.') },
      MemberExpression(node) { if (node.property.type === 'Identifier' && node.property.name === 'forwardRef' && !node.computed) tell(node, 'forwardRef is not used: ref is a prop of a function component.') },
    }
    if (w.layer === null || !(w.layer in MAY) && !w.free) return ref
    if (w.free || excused(context, w)) return ref
    const see = (node, source, how) => { if (typeof source?.value === 'string') { const why = check(w, source.value, how); if (why) tell(node, why) } }
    return {
      ...ref,
      ImportDeclaration(node) { if (!typeOnly(node)) see(node, node.source, 'static') },
      ExportNamedDeclaration(node) { if (node.source && !typeOnly(node)) see(node, node.source, 'static') },
      ExportAllDeclaration(node) { if (node.exportKind !== 'type') see(node, node.source, 'static') },
      ImportExpression(node) { see(node, node.source, 'dynamic') },
      CallExpression(node) { if (node.callee.type === 'Identifier' && node.callee.name === 'require') see(node, node.arguments[0], 'static') },
    }
  },
}
