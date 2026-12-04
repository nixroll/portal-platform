import { INITIAL_WEEK, TIME_SLOTS, dateFromId, localToday, shiftDays, startOfWeek, shiftMonth, isAvailable } from './booking-dates.js?v=booking-limits-1';

const weekdayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const monthFormat = new Intl.DateTimeFormat('ru', { month: 'long', timeZone: 'UTC' });
const dateFormat = new Intl.DateTimeFormat('ru', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthTitle = date => {
  const name = monthFormat.format(dateFromId(date));
  return name[0].toUpperCase() + name.slice(1);
};

export function createBookingCalendar(root, { onBack }) {
  const days = root.querySelector('#booking-days');
  const times = root.querySelector('#booking-times');
  const monthSelect = root.querySelector('#booking-month');
  const monthLabel = root.querySelector('#booking-month-label');
  const continueButton = root.querySelector('#booking-continue');
  const previousWeek = root.querySelector('[data-booking-shift="-1"]');
  let week = INITIAL_WEEK;
  let displayedMonth = INITIAL_WEEK.slice(0, 7) + '-01';
  let selectedDate;
  let selectedTime;
  let renderedToday;

  // Safari can treat programmatically restored focus after a tap as keyboard
  // focus. Track the actual input method before rebuilding selected buttons.
  const usePointer = () => root.classList.remove('booking-keyboard');
  root.addEventListener('pointerdown', usePointer, { passive: true });
  root.addEventListener('touchstart', usePointer, { passive: true });
  root.addEventListener('keydown', event => {
    if (!event.metaKey && !event.ctrlKey && !event.altKey && ['Tab', 'Enter', ' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
      root.classList.add('booking-keyboard');
    }
  });

  function dateButton(id, label, today) {
    const selected = id === selectedDate;
    return `<button type="button" class="booking-day booking-surface" data-date="${id}" aria-label="${dateFormat.format(dateFromId(id))}" aria-pressed="${selected}" ${isAvailable(id, today) ? '' : 'disabled'}>${label}</button>`;
  }

  function render(focusSelector) {
    const today = localToday();
    renderedToday = today;
    const earliestWeek = startOfWeek(today);
    const earliestMonth = today.slice(0, 7) + '-01';
    if (week < earliestWeek) week = earliestWeek;
    if (displayedMonth < earliestMonth) displayedMonth = earliestMonth;
    if (selectedDate && selectedDate < today) { selectedDate = undefined; selectedTime = undefined; }
    previousWeek.disabled = week <= earliestWeek;
    monthLabel.textContent = monthTitle(displayedMonth);
    const displayedYear = dateFromId(displayedMonth).getUTCFullYear();
    const initialYear = Number(today.slice(0, 4));
    const options = [];
    for (let year = Math.min(initialYear, displayedYear); year <= Math.max(initialYear + 1, displayedYear); year++) {
      const months = Array.from({ length: 12 }, (_, month) => {
        const id = shiftMonth(`${year}-01-01`, month);
        if (id < earliestMonth) return '';
        return `<option value="${id}">${monthTitle(id)}</option>`;
      });
      options.push(`<optgroup label="${year}">${months.join('')}</optgroup>`);
    }
    monthSelect.innerHTML = options.join('');
    monthSelect.value = displayedMonth;
    monthSelect.setAttribute('aria-label', `Выбрать месяц: ${monthTitle(displayedMonth)} ${displayedYear}`);
    days.innerHTML = Array.from({ length: 7 }, (_, i) => {
      const id = shiftDays(week, i);
      return dateButton(id, `<span class="booking-weekday">${weekdayNames[i]}</span><span class="booking-day-number">${Number(id.slice(-2))}</span>`, today);
    }).join('');
    const hasAvailableDates = Array.from({ length: 7 }, (_, i) => shiftDays(week, i)).some(id => isAvailable(id, today));
    times.innerHTML = TIME_SLOTS.map(time => `<button type="button" class="booking-time booking-surface" data-time="${time}" aria-label="Начало записи в ${time}" aria-pressed="${selectedTime === time}" ${hasAvailableDates ? '' : 'disabled'}>${time}</button>`).join('');
    continueButton.disabled = !selectedDate || !selectedTime;
    if (selectedDate && selectedTime) {
      continueButton.setAttribute('aria-label', `Продолжить: ${dateFormat.format(dateFromId(selectedDate))}, ${selectedTime}`);
    } else continueButton.removeAttribute('aria-label');
    if (focusSelector && root.classList.contains('booking-keyboard')) root.querySelector(focusSelector)?.focus({ preventScroll: true });
  }

  root.addEventListener('click', event => {
    const date = event.target.closest('[data-date]');
    const time = event.target.closest('[data-time]');
    const shift = event.target.closest('[data-booking-shift]');
    if (date && !date.disabled && isAvailable(date.dataset.date)) {
      if (selectedDate !== date.dataset.date) selectedTime = undefined;
      selectedDate = date.dataset.date;
      render(`[data-date="${selectedDate}"]`);
    } else if (time && !time.disabled) {
      if (!selectedDate || !isAvailable(selectedDate)) selectedDate = Array.from({ length: 7 }, (_, i) => shiftDays(week, i)).find(id => isAvailable(id));
      if (!selectedDate) return;
      selectedTime = time.dataset.time;
      render(`[data-time="${selectedTime}"]`);
    } else if (shift && !shift.disabled) {
      const direction = Number(shift.dataset.bookingShift);
      if (direction < 0 && week <= startOfWeek(localToday())) return;
      week = shiftDays(week, direction * 7);
      displayedMonth = week.slice(0, 7) + '-01';
      selectedDate = undefined;
      selectedTime = undefined;
      render();
    }
  });

  monthSelect.addEventListener('change', () => {
    if (monthSelect.value < localToday().slice(0, 7) + '-01') { render(); return; }
    if (monthSelect.value === displayedMonth) return;
    displayedMonth = monthSelect.value;
    week = startOfWeek(displayedMonth);
    if (week < displayedMonth) week = shiftDays(week, 7);
    selectedDate = undefined;
    selectedTime = undefined;
    render();
  });
  root.querySelector('[data-booking-back]').addEventListener('click', onBack);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !root.hidden) render();
  });
  window.setInterval(() => {
    if (!root.hidden && localToday() !== renderedToday) render();
  }, 60_000);
  // The next booking step is intentionally deferred until its design is ready.
  // Keep the selected appointment available for that step without submitting it.
  continueButton.addEventListener('click', () => {
    if (!selectedDate || !selectedTime || !isAvailable(selectedDate)) { render(); return; }
    root.dispatchEvent(new CustomEvent('booking:continue', { bubbles: true, detail: { date: selectedDate, time: selectedTime } }));
  });
  render();
  return { open() { render(); root.focus({ preventScroll: true }); } };
}
