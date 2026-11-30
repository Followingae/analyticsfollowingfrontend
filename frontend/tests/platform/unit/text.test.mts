import assert from 'node:assert/strict'
import test from 'node:test'
import { fold, initials } from '@/platform/lib/text.pure'

test('fold: alef forms, ya, ta marbuta, marks, the stretch line, case and accents', () => {
  const plain = '\u0627\u062d\u0645\u062f'
  for (const s of ['\u0623\u062d\u0645\u062f', '\u0625\u062d\u0645\u062f', '\u0622\u062d\u0645\u062f', '\u0671\u062d\u0645\u062f', '\u0623\u064e\u062d\u0652\u0645\u064e\u062f', '\u0627\u062d\u0640\u0640\u0645\u062f']) assert.equal(fold(s), plain)
  assert.equal(fold('\u0633\u0627\u0631\u0629'), '\u0633\u0627\u0631\u0647')
  assert.equal(fold('\u0644\u064a\u0644\u0649'), '\u0644\u064a\u0644\u064a')
  for (const [s, is] of [['  Ren\u00e9e   CAF\u00c9 ', 'renee cafe'], ['@Lina.Aziz', 'lina.aziz'], ['\ufb01ne', 'fine'], ['', '']] as const) assert.equal(fold(s), is)
})
test('initials: first and last name, one letter in Arabic', () => {
  for (const [name, text] of [['Sara Haddad', 'SH'], ['Omar bin Khalil', 'OK'], ['noura', 'N'], ['  Lina   Aziz ', 'LA'], ['@lina.aziz', 'L'], ['\u00c9lise Aziz', '\u00c9A'], ['', ''], ['3rd Street', '3S'], ['"Brand" Co', 'BC']] as const) assert.equal(initials(name), text)
  assert.equal(initials('\u0633\u0627\u0631\u0629 \u062d\u062f\u0627\u062f'), '\u0633')
  assert.equal(initials('Sara \u062d\u062f\u0627\u062f'), 'S')
})
