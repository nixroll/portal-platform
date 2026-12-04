import test from 'node:test';
import assert from 'node:assert/strict';
import { localToday, shiftDays, shiftMonth, startOfWeek, isAvailable } from '../booking-dates.js';

test('weeks cross year and month boundaries without changing weekdays', () => {
  assert.equal(shiftDays('2026-12-28', 7), '2027-01-04');
  assert.equal(shiftDays('2027-01-04', -7), '2026-12-28');
  assert.equal(startOfWeek('2027-01-03'), '2026-12-28');
  assert.equal(startOfWeek('2026-12-09'), '2026-12-07');
});
test('month navigation always lands on the first, including leap years', () => {
  assert.equal(shiftMonth('2026-12-31', 1), '2027-01-01');
  assert.equal(shiftMonth('2028-03-31', -1), '2028-02-01');
  assert.equal(shiftDays('2028-02-28', 1), '2028-02-29');
  assert.equal(shiftDays('2028-02-29', 1), '2028-03-01');
});
test('prototype availability matches the Figma dates and excludes past days', () => {
  assert.deepEqual(Array.from({ length: 7 }, (_, i) => isAvailable(shiftDays('2026-12-07', i), '2026-12-04')), [false, true, true, true, false, false, true]);
  assert.equal(isAvailable('2026-12-02', '2026-12-04'), false);
  assert.equal(isAvailable('2026-12-08', '2026-12-09'), false);
  assert.equal(isAvailable('2026-12-09', '2026-12-09'), true);
});
test('today follows the device local date at midnight and the year boundary', () => {
  assert.equal(localToday(new Date(2026, 11, 4, 0, 5)), '2026-12-04');
  assert.equal(localToday(new Date(2027, 0, 1, 0, 5)), '2027-01-01');
});
