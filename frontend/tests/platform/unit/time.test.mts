import assert from 'node:assert/strict'
import test from 'node:test'
import { age, clock, dayKey, dayLabel, due, fromWall, full, held, moment, past, workingDays } from '@/platform/lib/time.pure'

// Monday 30 November 2026, 14:00 in Dubai.
const now = '2026-11-30T10:00:00Z', at = (day: string, time: string) => fromWall(day, time)

test('read: a stamp without a zone is UTC, a bare date never shifts', () => {
  for (const t of ['2026-11-30T10:05:00', '2026-11-30 10:05:00+00', '2026-11-30T14:05:00+04:00', '2026-11-30T14:05:00.123456+0400', Date.parse('2026-11-30T10:05:00Z'), new Date('2026-11-30T10:05:00Z')]) assert.equal(clock(t), '14:05')
  assert.equal(clock('2026-11-30'), null)
  assert.equal(dayKey('2026-11-30'), '2026-11-30')
  assert.equal(dayKey('2026-11-30T20:30:00Z'), '2026-12-01')
  assert.equal(dayKey('2026-11-30T19:59:59Z'), '2026-11-30')
  for (const bad of ['', 'soon', '2026-02-30', '2026-13-01', '2026-11-30T99:00:00Z', NaN, Infinity, null, undefined]) assert.equal(moment(bad), null, String(bad))
})
test('past', () => {
  const vectors = [
    ['2026-11-30', '14:00', 'now'], ['2026-11-30', '13:56', '4m'], ['2026-11-30', '13:01', '59m'], ['2026-11-30', '13:00', '13:00'], ['2026-11-30', '09:30', '09:30'], ['2026-11-29', '16:10', 'Yesterday 16:10'],
    ['2026-11-26', '17:00', 'Thu 17:00'], ['2026-11-24', '09:00', 'Tue 09:00'], ['2026-11-23', '12:00', '23 Nov'], ['2025-11-27', '12:00', '27 Nov 2025'],
  ] as const
  for (const [day, time, text] of vectors) assert.equal(past(at(day, time), now), text)
  assert.equal(past('2026-11-30T09:59:20Z', now), 'now')
  assert.equal(past('2026-11-30T10:00:40Z', now), 'now')
  for (const [day, text] of [['2026-11-30', 'Today'], ['2026-11-29', 'Yesterday'], ['2026-11-26', '26 Nov']] as const) assert.equal(past(day, now), text)
  assert.equal(past(null, now), null)
  assert.equal(past(at('2026-11-29', '23:50'), at('2026-11-30', '00:10')), '20m')
})
test('due', () => {
  const vectors = [
    ['2026-11-30', '14:40', 'Due in 40m', true], ['2026-11-30', '15:00', 'Due in 1h', true], ['2026-11-30', '15:59', 'Due in 1h', true], ['2026-11-30', '16:00', 'Due in 2h', true], ['2026-11-30', '17:00', 'Due in 3h', false], ['2026-11-30', '18:00', 'Due in 4h', false],
    ['2026-11-30', '20:00', 'Due today 20:00', false], ['2026-12-01', '10:00', 'Due tomorrow 10:00', false], ['2026-12-03', '17:00', 'Due Thu 17:00', false], ['2026-12-06', '09:00', 'Due Sun 09:00', false],
    ['2026-12-07', '09:00', 'Due Mon 7 Dec', false], ['2026-12-13', '12:00', 'Due Sun 13 Dec', false], ['2027-01-13', '12:00', 'Due Wed 13 Jan 2027', false],
  ] as const
  for (const [day, time, text, soon] of vectors) assert.deepEqual(due(at(day, time), now), { text, soon })
  for (const gone of [at('2026-11-30', '13:59'), at('2026-11-30', '14:00'), '2026-11-29', null]) assert.equal(due(gone, now), null)
  for (const [day, text] of [['2026-11-30', 'Due today'], ['2026-12-01', 'Due tomorrow'], ['2026-12-03', 'Due Thu']] as const) assert.equal(due(day, now)?.text, text)
  assert.equal(due(at('2026-12-01', '01:00'), at('2026-11-30', '22:00'))?.text, 'Due in 3h')
  assert.equal(due('2026-11-30T10:59:30Z', now)?.text, 'Due in 1h')
})
test('age: two clocks, and late wins', () => {
  const chip = (text: string, tone: string, late = false) => ({ text, tone, chip: true, late }), noon = (d: number) => at(`2026-11-${d}`, '12:00')
  assert.deepEqual(age(at('2026-11-30', '09:00'), null, now), { text: 'Today', tone: 'neutral', chip: false, late: false })
  for (const [d, text, tone] of [[28, '2d', 'neutral'], [26, '4d', 'warn'], [25, '5d', 'warn'], [22, '8d', 'bad']] as const) assert.deepEqual(age(noon(d), null, now), chip(text, tone))
  for (const [promised, text] of [[at('2026-11-30', '11:00'), '3h late'], [noon(26), '4d late'], [at('2026-11-30', '13:50'), '10m late'], ['2026-11-29', '1d late'], ['2026-11-27', '3d late']] as const) assert.deepEqual(age(noon(28), promised, now), chip(text, 'bad', true))
  for (const kept of [at('2026-11-30', '17:00'), at('2026-11-30', '14:00'), '2026-11-30', '2026-12-04']) assert.deepEqual(age(noon(28), kept, now), chip('2d', 'neutral'))
  assert.deepEqual(age(noon(28), null, now, [1, 2]), chip('2d', 'bad'))
  assert.equal(age(null, null, now), null)
})
test('full, day labels, wall clock', () => {
  assert.equal(full(at('2026-11-27', '16:10')), 'Friday 27 November 2026, 16:10 UAE')
  assert.equal(full('2026-11-27'), 'Friday 27 November 2026')
  for (const [day, text] of [[at('2026-11-30', '00:00'), 'Today'], ['2026-11-29', 'Yesterday'], ['2026-12-01', 'Tomorrow'], ['2026-11-23', 'Monday 23 November'], ['2025-11-27', 'Thursday 27 November 2025']] as const) assert.equal(dayLabel(day, now), text)
  assert.equal(fromWall('2026-12-03', '17:00'), '2026-12-03T13:00:00.000Z')
  assert.equal(fromWall('2026-12-03', '02:30'), '2026-12-02T22:30:00.000Z')
  for (const [d, t] of [['2026-02-30', '10:00'], ['2026-12-03', '24:00'], ['2026-12-03', '17'], ['', '10:00']] as const) assert.throws(() => fromWall(d, t), RangeError)
})
test('working days: Monday to Friday, without the holidays', () => {
  const vectors = [['2026-11-27', '2026-11-30', 1], ['2026-11-30', '2026-12-04', 4], ['2026-11-30', '2026-11-30', 0], ['2026-12-04', '2026-11-30', 0], ['2026-11-28', '2026-11-29', 0], ['2026-11-30T21:00:00Z', '2026-12-02', 1]] as const
  for (const [from, to, n] of vectors) assert.equal(workingDays(from, to), n)
  assert.equal(workingDays('2026-11-30', '2026-12-04', ['2026-12-01', '2026-12-02']), 2)
})
test('held: how long something has been where it is, in words', () => {
  // The days are UAE calendar days: 23:30 on Sunday in Dubai is yesterday at 14:00 on Monday, whatever the hours between.
  for (const [since, text] of [[at('2026-11-30', '09:00'), 'today'], [at('2026-11-29', '23:30'), '1 day'], ['2026-11-27', '3 days'], [at('2026-11-27', '16:10'), '3 days'], ['2026-10-31', '30 days']] as const) assert.equal(held(since, now), text)
  for (const none of [null, undefined, '', 'soon', '2026-12-01', at('2026-12-01', '09:00')]) assert.equal(held(none, now), null)
})
