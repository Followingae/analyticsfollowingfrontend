import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { Arrivals } from '@/platform/lib/motion/arrival'
import { delayOf, DUR, EASE, LANDED_MS, STAGGER, TRAVEL } from '@/platform/lib/motion/tokens'

test('the numbers are those of the custom properties', () => {
  const css = fs.readFileSync(path.resolve(import.meta.dirname, '../../../src/platform/foundations/scope.css'), 'utf8'), value = (n: string) => new RegExp(`--fp-${n}: ([^;]+);`).exec(css)?.[1]
  for (const k of ['instant', 'fast', 'base', 'slow'] as const) assert.equal(value(`d-${k}`), `${Math.round(DUR[k] * 1000)}ms`)
  for (const k of ['standard', 'emphasis'] as const) assert.equal(value(`ease-${k}`), `cubic-bezier(${EASE[k].join(', ')})`)
  assert.equal(value('travel'), `${TRAVEL.row}px`)
  assert.equal(value('travel-tile'), `${TRAVEL.tile}px`)
})
test('the stagger stops: a row of five thousand begins with the twelfth, and what arrives has landed in time', () => {
  for (const k of ['row', 'tile', 'column'] as const) assert.equal(delayOf(k, 1), STAGGER[k])
  for (const [k, i] of [['row', 11], ['tile', 7], ['column', 7]] as const) assert.equal(delayOf(k, 5_000), delayOf(k, i))
  for (const [k, length] of [['row', DUR.base], ['tile', DUR.base], ['column', DUR.slow]] as const) assert.ok((delayOf(k, 5_000) + length) * 1000 <= LANDED_MS, k)
})
test('arrival: once per screen, in time, and not for the page a reload draws', () => {
  const a = new Arrivals(() => false)
  assert.equal(a.verdict('today', false, 0), null)
  assert.equal(a.verdict('today', true, 1_000), true)
  assert.equal(a.verdict('today', true, 1_001), false)
  a.mark('today')
  assert.equal(a.verdict('today', true, 0), false)
  assert.equal(a.verdict('creators', true, 0), true)
  const b = new Arrivals(() => true)
  for (let i = 0; i < 2; i++) assert.equal(b.verdict('today', true, 0), false)
  assert.equal(b.verdict('creators', true, 0), true)
})
