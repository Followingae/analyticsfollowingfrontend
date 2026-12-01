/* The type errors of the whole repository, counted. Today's code has them and builds ignore them; new code adds none, and the count never grows.
   What a build wrote into .next is not counted: it is there or not, and it is not source.
   node scripts/platform/old-errors.mjs            (from the folder that holds src; about half a minute) */
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { isOurs, started } from './ours.mjs'

/** 1,739 at the tag. One of them was a custom property in a style of today's code, which the type of a style knows since scripts/platform/react.d.ts. */
export const TODAY = 1738
/** Reads what tsc printed: every error with its file, without those of .next. */
export function count(out) {
  const lines = out.split('\n').filter((l) => /\berror TS\d+/.test(l) && !l.startsWith('.next/') && !l.startsWith('.next\\'))
  const ours = lines.filter((l) => isOurs(l.split('(')[0].split(path.sep).join('/')))
  return { all: lines.length, ours }
}
export function oldErrors({ root }) {
  const tsc = path.join(root, 'node_modules/typescript/bin/tsc')
  const r = spawnSync(process.execPath, [tsc, '--noEmit', '-p', 'tsconfig.json', '--incremental', 'false', '--pretty', 'false'], { cwd: root, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 })
  const { all, ours } = count(`${r.stdout ?? ''}${r.stderr ?? ''}`), problems = [...ours.slice(0, 30)]
  if (ours.length > 0) problems.push(`${ours.length} errors are in new code. New code has none.`)
  if (all > TODAY) problems.push(`The repository has ${all} type errors. Today's count is ${TODAY}: a file of today was changed, or new code broke one.`)
  if (all === 0) problems.push('tsc printed no error at all, which today\'s code cannot do: it did not run.')
  return { problems, all }
}

if (started(import.meta)) {
  const r = oldErrors({ root: process.cwd() })
  for (const p of r.problems) console.log(p)
  console.log(r.problems.length ? `old errors: ${r.problems.length} to fix` : `old errors: ok (${r.all} in the whole repository, none of ours, today's count is ${TODAY})`)
  process.exit(r.problems.length ? 1 : 0)
}
