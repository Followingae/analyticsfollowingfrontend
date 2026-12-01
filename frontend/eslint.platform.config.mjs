/* The lint of new code only. Run by scripts/platform/gate.mjs with --no-config-lookup and --no-inline-config, so nothing is switched off in a file:
   an exception is a file named here beside its rule, with its reason, and the integrator owns this list. Every rule is an error. */
import { createRequire } from 'node:module'
import fp from './scripts/platform/eslint-fp.mjs'

const near = createRequire(new URL('../package.json', import.meta.url))
const next = createRequire(near.resolve('eslint-config-next'))
const get = (name) => { try { return near(name) } catch { return next(name) } }
const ts = get('@typescript-eslint/eslint-plugin'), parser = get('@typescript-eslint/parser'), hooks = get('eslint-plugin-react-hooks'), a11y = get('eslint-plugin-jsx-a11y')

/** rule: [{ file, why }]. file is a path from the folder that holds src; a star at its end covers a folder. */
const EXCEPT = {
  'fp/colour': [
    { file: 'src/platform/kit/fixtures/plates.ts', why: 'Drawn pictures carry their own colours, as a photograph does.' },
    { file: 'src/platform/kit/mail-frame/mail-frame.stories.tsx', why: 'The HTML of an email is styled by itself and drawn in its own frame.' },
  ],
  'fp/element': [
    { file: 'src/platform/root/plain.tsx', why: 'The plain link and button the roots draw until the shell of W5 replaces them.' },
    { file: 'src/platform/kit/*', why: 'The Kit draws what it tests.' },
  ],
  'fp/style': [
    { file: 'src/platform/core/links/app-link/*', why: 'The one anchor of the tree takes className: a button with an address, the first cell of a row and a tab draw their own look on it (4.1).' },
    { file: 'src/platform/foundations/kit/colour/colour.stories.tsx', why: 'A swatch of the colour page carries its own colour and its label inside it.' },
  ],
  'fp/calls': [
    { file: 'src/platform/kit/stage/*', why: 'The frame of the Kit reads its own address.' },
  ],
}
const opt = (rule) => ['error', { allow: EXCEPT[rule] ?? [] }]
/** A shared config as it is, but nothing in it only warns: what it switches on is an error, what it leaves off stays off. */
const level = (v) => (Array.isArray(v) ? v[0] : v)
const all = (rules) => Object.fromEntries(Object.entries(rules).map(([k, v]) => [k, level(v) === 'off' || level(v) === 0 ? 'off' : Array.isArray(v) ? ['error', ...v.slice(1)] : 'error']))

export default [
  {
    files: ['**/*.{ts,tsx,mts,mjs,cjs}'],
    linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'error' },
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true }, sourceType: 'module' } },
    plugins: { '@typescript-eslint': ts, 'react-hooks': hooks, 'jsx-a11y': a11y, fp },
    rules: {
      'no-empty': 'error',
      'no-warning-comments': ['error', { terms: ['todo', 'fixme', 'xxx', 'hack'], location: 'anywhere' }],
      'max-lines': ['error', { max: 400 }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      'fp/text': opt('fp/text'),
    },
  },
  {
    files: ['src/platform/**/*.{ts,tsx,mts}', 'src/app/platform/**/*.{ts,tsx}'],
    rules: {
      ...all((a11y.flatConfigs?.strict ?? a11y.configs.strict).rules),
      ...all((hooks.configs['recommended-latest'] ?? hooks.configs.recommended).rules),
      ...Object.fromEntries(Object.keys(fp.rules).map((k) => [`fp/${k}`, opt(`fp/${k}`)])),
      // A box that scrolls by itself is reached with the keyboard (a board's lanes, a long table): it is a named group with a tab stop.
      'jsx-a11y/no-noninteractive-tabindex': ['error', { tags: [], roles: ['tabpanel', 'group', 'region'], allowExpressionValues: true }],
    },
  },
]
