/* The platform's own lint rules, as one plugin: fp/<rule>. Each rule says the file, the line, what is refused and what to write instead.
   The rules are in scripts/platform/lint; their samples, one refused and one allowed each, are in tests/platform/unit/lint.test.mts. */
import { colour, sides, size } from './lint/classes.mjs'
import { layers } from './lint/layers.mjs'
import { element, motion, onePrimary, portal, queueClear, style } from './lint/markup.mjs'
import { brandSafe, calls, moneyText, stories, text } from './lint/words.mjs'

export const RULES = { layers, colour, size, sides, element, style, motion, calls, portal, text, 'money-text': moneyText, 'brand-safe': brandSafe, 'queue-clear': queueClear, 'one-primary': onePrimary, stories }
export default { meta: { name: 'fp' }, rules: RULES }
