/* The ownership map: every catalogue entry belongs to exactly one module, every module to one owner, and an owner's wave is the wave of its modules.
   Held on src/platform/kit/catalogue.json, which the Kit, the coverage and the frames read. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import catalogue from '@/platform/kit/catalogue.json' with { type: 'json' }

interface Module { owner: string; wave: string; covers: string[] }
interface Entry { name: string; module: string }
const modules = catalogue.modules as Record<string, Module>, entries = catalogue.entries as Record<string, Entry>
const PARTS: Readonly<Record<string, number>> = { '01': 47, '02': 96, '03': 54, '04': 71, '05': 34, '07': 57 }
const WAVE: readonly (readonly [RegExp, string])[] = [[/^A17$/, 'W5'], [/^G\d+$/, 'W0'], [/^[KP]\d+$/, 'W1'], [/^C\d+$/, 'W2'], [/^(?:SH|T)\d+$/, 'W3'], [/^[DMB]\d+$/, 'W4'], [/^A\d+$/, 'W6']]

test('359 entries, and as many per part as the catalogue has', () => {
  const ids = Object.keys(entries)
  assert.equal(ids.length, 359)
  for (const [part, count] of Object.entries(PARTS)) assert.equal(ids.filter((id) => id.startsWith(`${part}:`)).length, count, `part ${part}`)
  for (const id of ids) assert.match(id, /^0[1-57]:[a-z0-9]+(?:-[a-z0-9]+)*$/)
})
test('every entry is covered by exactly one module, the one it names', () => {
  const covered = Object.entries(modules).flatMap(([folder, m]) => m.covers.map((id) => [id, folder] as const))
  assert.equal(covered.length, 359)
  assert.equal(new Set(covered.map(([id]) => id)).size, 359, 'an entry is covered twice')
  for (const [id, folder] of covered) assert.equal(entries[id]?.module, folder, id)
  for (const [id, e] of Object.entries(entries)) { assert.ok(modules[e.module]?.covers.includes(id), id); assert.match(e.name, /^[A-Z][A-Za-z0-9 :>()/,.'&+-]*$/, id) }
})
test('326 modules answer for the entries, and the rest cover none', () => {
  const all = Object.values(modules)
  assert.equal(all.filter((m) => m.covers.length > 0).length, 326)
  assert.ok(all.filter((m) => m.covers.length === 0).length > 0)
})
test('a module is a kebab-case folder of a known layer, and its wave is its owner\'s', () => {
  for (const [folder, m] of Object.entries(modules)) {
    assert.match(folder, /^(?:foundations\/kit|kit|primitives|templates|(?:core|shared|domain|messaging|brand)\/[a-z]+|(?:screens|brand-screens)\/[a-z]+(?:\/[a-z-]+\/panels)?)\/[a-z0-9]+(?:-[a-z0-9]+)*$/, folder)
    const rule = WAVE.find(([owner]) => owner.test(m.owner))
    assert.ok(rule, `${folder}: ${m.owner} is no owner`)
    assert.equal(m.wave, rule[1], folder)
  }
})
test('the lint page is the ground\'s, and nobody owns a folder twice', () => {
  assert.deepEqual(modules['foundations/kit/lint'], { owner: 'G3', wave: 'W0', covers: ['01:foundation-lint'] })
  const names = Object.keys(modules)
  assert.equal(new Set(names).size, names.length)
})
