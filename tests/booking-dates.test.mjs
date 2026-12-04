import test from 'node:test';
import assert from 'node:assert/strict';
import { monthGrid, shiftDays, shiftMonth, startOfWeek, isAvailable } from '../booking-dates.js';

test('weeks cross year and month boundaries without changing weekdays', () => {
  assert.equal(shiftDays('2026-12-28', 7), '2027-01-04');
  assert.equal(shiftDays('2027-01-04', -7), '2026-12-28');
  assert.equal(startOfWeek('2027-01-03'), '2026-12-28');
  assert.equal(startOfWeek('2026-12-09'), '2026-12-07');
});
test('month navigation always lands on the first, including leap years', () => {
  assert.equal(shiftMonth('2026-12-31', 1), '2027-01-01');
  assert.equal(shiftMonth('2028-03-31', -1), '2028-02-01');
  const leap = monthGrid('2028-02-01').filter(day => day.inMonth);
  assert.equal(leap.length, 29);
});
test('month grid has complete Monday-first weeks and exactly one of each day', () => {
  for (const id of ['2026-12-01', '2027-01-01', '2027-02-01', '2028-02-01']) {
    const grid = monthGrid(id);
    assert.equal(grid.length % 7, 0);
    assert.equal(new Date(grid[0].date).getUTCDay(), 1);
    assert.equal(new Set(grid.map(day => day.date)).size, grid.length);
  }
  assert.equal(monthGrid('2026-12-01')[1].date, '2026-12-01');
});
test('prototype availability matches the Figma dates and excludes past days', () => {
  assert.deepEqual(Array.from({ length: 7 }, (_, i) => isAvailable(shiftDays('2026-12-07', i))), [false, true, true, true, false, false, true]);
  assert.equal(isAvailable('2026-12-02'), false);
});
