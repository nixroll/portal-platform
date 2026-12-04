import { INITIAL_WEEK, TIME_SLOTS, dateFromId, shiftDays, startOfWeek, shiftMonth, monthGrid, isAvailable } from './booking-dates.js?v=booking-calendar-1';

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
  const monthPanel = root.querySelector('#booking-month-panel');
  const monthButton = root.querySelector('#booking-month');
  const continueButton = root.querySelector('#booking-continue');
  const navigation = root.querySelector('.booking-week-nav');
  let week = INITIAL_WEEK;
  let displayedMonth = INITIAL_WEEK.slice(0, 7) + '-01';
  let selectedDate;
  let selectedTime;
  let monthOpen = false;

  function dateButton(id, label) {
    const selected = id === selectedDate;
    return `<button type="button" class="booking-day booking-surface" data-date="${id}" aria-label="${dateFormat.format(dateFromId(id))}" aria-pressed="${selected}" ${isAvailable(id) ? '' : 'disabled'}>${label}</button>`;
  }

  function render(focusSelector) {
    days.hidden = monthOpen;
    times.hidden = monthOpen;
    monthPanel.hidden = !monthOpen;
    monthButton.setAttribute('aria-expanded', String(monthOpen));
    monthButton.textContent = monthTitle(monthOpen ? displayedMonth : week);
    monthButton.setAttribute('aria-label', `${monthTitle(monthOpen ? displayedMonth : week)} ${dateFromId(monthOpen ? displayedMonth : week).getUTCFullYear()}, ${monthOpen ? 'закрыть календарь месяца' : 'открыть календарь месяца'}`);
    navigation.setAttribute('aria-label', monthOpen ? 'Переключение месяцев' : 'Переключение недель');
    for (const button of navigation.querySelectorAll('button')) {
      button.setAttribute('aria-label', Number(button.dataset.bookingShift) < 0 ? (monthOpen ? 'Предыдущий месяц' : 'Предыдущая неделя') : (monthOpen ? 'Следующий месяц' : 'Следующая неделя'));
    }
    days.innerHTML = Array.from({ length: 7 }, (_, i) => {
      const id = shiftDays(week, i);
      return dateButton(id, `<span class="booking-weekday">${weekdayNames[i]}</span><span class="booking-day-number">${Number(id.slice(-2))}</span>`);
    }).join('');
    const hasAvailableDates = Array.from({ length: 7 }, (_, i) => shiftDays(week, i)).some(isAvailable);
    times.innerHTML = TIME_SLOTS.map(time => `<button type="button" class="booking-time booking-surface" data-time="${time}" aria-label="Начало записи в ${time}" aria-pressed="${selectedTime === time}" ${hasAvailableDates ? '' : 'disabled'}>${time}</button>`).join('');
    if (monthOpen) {
      monthPanel.innerHTML = `<h2>${monthTitle(displayedMonth)} ${dateFromId(displayedMonth).getUTCFullYear()}</h2><div class="booking-month-grid">${weekdayNames.map(day => `<span class="booking-month-weekday" aria-hidden="true">${day}</span>`).join('')}${monthGrid(displayedMonth).map(({ date, inMonth }) => inMonth ? dateButton(date, `<span class="booking-day-number">${Number(date.slice(-2))}</span>`) : '<span aria-hidden="true"></span>').join('')}</div>`;
    }
    continueButton.disabled = !selectedDate || !selectedTime;
    if (selectedDate && selectedTime) {
      continueButton.setAttribute('aria-label', `Продолжить: ${dateFormat.format(dateFromId(selectedDate))}, ${selectedTime}`);
    } else continueButton.removeAttribute('aria-label');
    if (focusSelector) root.querySelector(focusSelector)?.focus({ preventScroll: true });
  }

  root.addEventListener('click', event => {
    const date = event.target.closest('[data-date]');
    const time = event.target.closest('[data-time]');
    const shift = event.target.closest('[data-booking-shift]');
    if (date && !date.disabled) {
      if (selectedDate !== date.dataset.date) selectedTime = undefined;
      selectedDate = date.dataset.date;
      if (monthOpen) {
        week = startOfWeek(selectedDate);
        monthOpen = false;
      }
      render(`[data-date="${selectedDate}"]`);
    } else if (time && !time.disabled) {
      if (!selectedDate) selectedDate = Array.from({ length: 7 }, (_, i) => shiftDays(week, i)).find(isAvailable);
      if (!selectedDate) return;
      selectedTime = time.dataset.time;
      render(`[data-time="${selectedTime}"]`);
    } else if (shift) {
      const direction = Number(shift.dataset.bookingShift);
      if (monthOpen) displayedMonth = shiftMonth(displayedMonth, direction);
      else { week = shiftDays(week, direction * 7); selectedDate = undefined; selectedTime = undefined; }
      render();
    }
  });

  monthButton.addEventListener('click', () => {
    monthOpen = !monthOpen;
    if (monthOpen) displayedMonth = (selectedDate || week).slice(0, 7) + '-01';
    render();
  });
  root.querySelector('[data-booking-back]').addEventListener('click', () => {
    if (monthOpen) { monthOpen = false; render(); } else onBack();
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && monthOpen) { monthOpen = false; render(); monthButton.focus(); }
  });
  // The next booking step is intentionally deferred until its design is ready.
  // Keep the selected appointment available for that step without submitting it.
  continueButton.addEventListener('click', () => {
    root.dispatchEvent(new CustomEvent('booking:continue', { bubbles: true, detail: { date: selectedDate, time: selectedTime } }));
  });
  render();
  return { open() { render(); root.focus({ preventScroll: true }); } };
}
