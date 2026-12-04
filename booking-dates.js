// Calendar-only prototype data, matching the December 2026 Figma examples.
// Availability will be supplied by the booking API when it is connected.
export const INITIAL_WEEK = '2026-12-07';
export const DEMO_TODAY = '2026-12-04';
export const TIME_SLOTS = Array.from({ length: 12 }, (_, i) => `${i + 9}:00`);

export function dateFromId(id) { return new Date(`${id}T12:00:00Z`); }
export function dateId(date) { return date.toISOString().slice(0, 10); }
export function shiftDays(id, count) {
  const date = dateFromId(id);
  date.setUTCDate(date.getUTCDate() + count);
  return dateId(date);
}
export function startOfWeek(id) {
  return shiftDays(id, -((dateFromId(id).getUTCDay() + 6) % 7));
}
export function shiftMonth(id, count) {
  const date = dateFromId(id);
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + count);
  return dateId(date);
}
export function isAvailable(id) {
  return id >= DEMO_TODAY && [0, 2, 3, 4].includes(dateFromId(id).getUTCDay());
}
