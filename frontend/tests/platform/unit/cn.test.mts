import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import postcss from 'postcss'
import { cn } from '@/platform/lib/cn'

const read = (f: string) => fs.readFileSync(path.resolve(import.meta.dirname, '../../../src/platform', f), 'utf8')
const theme = postcss.parse(read('foundations/theme.css')), scope = postcss.parse(read('foundations/scope.css')), source = read('lib/cn.ts')
const GROUPS = ['text', 'spacing', 'radius', 'shadow', 'ease'] as const
const declared = new Set<string>(), used = new Set<string>(), names: Record<(typeof GROUPS)[number], string[]> = { text: [], spacing: [], radius: [], shadow: [], ease: [] }, utilities: string[] = []
scope.walkDecls((d) => { if (d.prop.startsWith('--fp-')) declared.add(d.prop) })
theme.walkDecls((d) => {
  for (const m of d.value.matchAll(/var\((--fp-[\w-]+)/g)) if (m[1]) used.add(m[1])
  const m = /^--(text|spacing|radius|shadow|ease)-([\w-]+?)(--[\w-]+)?$/.exec(d.prop)
  if (m?.[2] && m[3] === undefined) names[m[1] as (typeof GROUPS)[number]].push(m[2])
})
theme.walkAtRules('utility', (r) => { utilities.push(r.params) })
const list = (key: string): string[] => [...(new RegExp(`[\\s{']${key}'?: \\[([^\\]]*)\\]`).exec(source)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1] ?? '').sort()

test('every value theme.css names is in scope.css, and a registered name is a value of the scope and nothing else', () => {
  for (const v of used) assert.ok(declared.has(v), `${v} is in theme.css and not in scope.css`)
  theme.walkAtRules('theme', (r) => {
    assert.equal(r.params, 'inline')
    r.walkDecls((d) => {
      if (!/--(?:letter-spacing|font-weight)$/.test(d.prop)) assert.match(d.value, /^var\(--fp-[\w-]+\)$/, d.prop)
      assert.ok(!d.prop.startsWith('--breakpoint'), d.prop)
    })
  })
})
test('every value of scope.css is named in theme.css, or is one that is read as a custom property', () => {
  const direct = /^--fp-(?:[wh]-[\w-]+|chart-\d|d-\w+|travel(?:-tile)?|scale-(?:from|dialog)|skeleton(?:-sweep)?|thumb|plate|tile-min|focus-halo)$/
  for (const v of declared) assert.ok(used.has(v) || direct.test(v), `${v} is in scope.css and not in theme.css`)
})
test('both themes say every colour', () => {
  const colours = (start: string): Set<string> => {
    const found = new Set<string>()
    scope.walkRules((r) => { if (r.selector.startsWith(start) && found.size === 0) r.walkDecls((d) => { if (/oklch|color-mix|transparent/.test(d.value)) found.add(d.prop) }) })
    return found
  }
  const light = colours('[data-surface], [data-fp-theme="light"]'), dark = colours('[data-surface]:is(.dark, .dark *)')
  const constant = new Set(['lime', 'on-lime', 'on-photo', 'lime-hover', 'lime-pressed', 'thumb', 'plate', 'photo-disc', 'photo-chip'].map((n) => `--fp-${n}`))
  assert.ok(light.size > 40)
  for (const v of light) assert.equal(dark.has(v), !constant.has(v), v)
})
test('the names of theme.css are exactly the names of cn.ts', () => {
  for (const k of GROUPS) assert.deepEqual(list(k), [...names[k]].sort(), k)
  for (const [key, of] of [['font-size', /^(?:figure-|text-cell$)/], ['dur', /^dur-/], ['layerz', /^z-/]] as const) assert.deepEqual(list(key), utilities.filter((u) => of.test(u)).sort(), key)
  for (const u of utilities) assert.ok(u.includes('-'), `${u} is one word, which a file of today may contain`)
})
test('a size and a colour stand beside each other, and the last one of a group wins', () => {
  for (const t of names.text) assert.equal(cn(`text-${t} text-ink-3`), `text-${t} text-ink-3`)
  for (const s of names.spacing) for (const [before, after] of [['p-4', `p-${s}`], [`h-${s}`, 'h-9'], ['gap-2', `gap-${s}`], ['size-4', `size-${s}`]] as const) assert.equal(cn(before, after), after)
  for (const r of names.radius) assert.equal(cn('rounded-full', `rounded-${r}`), `rounded-${r}`)
  const last = [['text-title', 'text-body'], ['figure-l', 'text-label'], ['text-label', 'figure-xl'], ['text-cell', 'text-small'], ['leading-6 font-medium', 'figure-m'], ['shadow-e1', 'shadow-e2'], ['ease-standard', 'ease-emphasis'], ['duration-200', 'dur-fast'], ['dur-fast', 'dur-slow'], ['z-10', 'z-toast'], ['z-float', 'z-overlay']] as const
  for (const [a, b] of last) assert.equal(cn(a, b), b)
  assert.equal(cn('bg-paper', null, false, { 'bg-surface': true }), 'bg-surface')
  assert.equal(cn('border-line shadow-e1 state-layer'), 'border-line shadow-e1 state-layer')
})
