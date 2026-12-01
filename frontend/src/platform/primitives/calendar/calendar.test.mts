import assert from 'node:assert/strict'
import test from 'node:test'
import { pickerDate, pickerDay } from '@/platform/primitives/calendar/calendar.pure'

const ZONES = ['UTC', 'Asia/Dubai', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Pacific/Pago_Pago', 'America/Sao_Paulo', 'Australia/Lord_Howe', 'Europe/London']
const DAY_MS = 86_400_000
/** Every calendar day of two years, written without a clock of any zone. */
const days = (): string[] => Array.from({ length: 731 }, (_, i) => new Date(Date.UTC(2026, 0, 1) + i * DAY_MS).toISOString().slice(0, 10))

test('a day goes to the picker and comes back the same, wherever the device is', () => {
  const home = process.env.TZ
  try {
    for (const zone of ZONES) {
      process.env.TZ = zone
      for (const day of days()) {
        const date = pickerDate(day)
        assert.ok(date, `${day} in ${zone}`)
        assert.equal(pickerDay(date), day, `${day} in ${zone}`)
        assert.equal(date.getHours(), 12, `${day} in ${zone} is noon`)
      }
    }
  } finally {
    if (home === undefined) delete process.env.TZ
    else process.env.TZ = home
  }
})
test('the date is that day on this device', () => {
  const date = pickerDate('2026-12-03')
  assert.ok(date)
  assert.deepEqual([date.getFullYear(), date.getMonth(), date.getDate(), date.getDay()], [2026, 11, 3, 4])
})
test('what is no day is null', () => {
  for (const text of ['', '2026-13-01', '2026-02-31', '2026-2-3', '03/12/2026', '2026-12-03T10:00:00Z', 'tomorrow', '0026-12-03']) assert.equal(pickerDate(text), null, text)
  assert.equal(pickerDate(null), null)
  assert.equal(pickerDate(undefined), null)
})
test('a leap day exists in a leap year only', () => {
  assert.equal(pickerDay(pickerDate('2028-02-29')), '2028-02-29')
  assert.equal(pickerDate('2027-02-29'), null)
})
test('no date gives no day', () => {
  assert.equal(pickerDay(null), null)
  assert.equal(pickerDay(undefined), null)
  assert.equal(pickerDay(new Date(Number.NaN)), null)
})
test('a date late at night is still its own day', () => {
  assert.equal(pickerDay(new Date(2026, 10, 30, 23, 59, 59)), '2026-11-30')
  assert.equal(pickerDay(new Date(2026, 10, 30, 0, 0, 0)), '2026-11-30')
})
