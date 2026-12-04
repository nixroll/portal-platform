import { formatSelectionSummary } from './selection-summary.js?v=selection-tag-1';
import { createBookingCalendar } from './booking-calendar.js?v=booking-month-native-1';

const homePage = document.querySelector('#home');
const emptyPage = document.querySelector('#empty-page');
const selectionContainer = document.querySelector('#selection-container');
const selectionPrice = document.querySelector('#selection-price');
const selectionDescription = document.querySelector('#selection-description');
const pageLinks = [...document.querySelectorAll('[data-page]')];
const servicePages = [...document.querySelectorAll('[data-service-page]')].map(element => ({
  element,
  page: element.dataset.servicePage,
  filters: [...element.querySelectorAll('[data-filter]')],
  items: [...element.querySelectorAll('[data-categories]')],
  results: element.querySelector('[role="tabpanel"]'),
}));
const pageNames = { home: 'Главная', catalog: 'Услуги', map: 'Карта', booking: 'Запись' };
const pageIcons = {
  home: { normal: './assets/nav-home.svg', selected: './assets/nav-home-selected-v2.svg' },
  catalog: { normal: './assets/imgTag2.svg', selected: './assets/nav-catalog-selected-v2.svg' },
  map: { normal: './assets/imgMap2.svg', selected: './assets/nav-map-selected-v2.svg' },
  booking: { normal: './assets/imgCalendarDay1.svg', selected: './assets/nav-booking-selected-v2.svg' },
};
let activePage;
let activeFilter;
let homeScroll = 0;
let bookingReturnHash = '#home';
const bookingPage = document.querySelector('#booking');
const bottomNavigation = document.querySelector('.bottom-navigation');
const bookingCalendar = createBookingCalendar(bookingPage, {
  onBack: () => { location.hash = bookingReturnHash; },
});

function renderPage() {
  const [hash, category] = location.hash.slice(1).split('/');
  const nextPage = Object.hasOwn(pageNames, hash) ? hash : 'home';
  const servicePage = servicePages.find(view => view.page === nextPage);
  const nextFilter = servicePage?.filters.some(button => button.dataset.filter === category) ? category : 'all';
  if (nextPage === activePage && (!servicePage || nextFilter === activeFilter)) return;
  if (activePage === 'home' && nextPage !== 'home') homeScroll = window.scrollY;
  if (nextPage === 'booking' && activePage && activePage !== 'booking') {
    bookingReturnHash = activePage === 'catalog' && activeFilter !== 'all' ? `#catalog/${activeFilter}` : `#${activePage}`;
  }

  homePage.hidden = nextPage !== 'home';
  for (const view of servicePages) view.element.hidden = view.page !== nextPage;
  emptyPage.hidden = nextPage !== 'map';
  bookingPage.hidden = nextPage !== 'booking';
  bottomNavigation.hidden = nextPage === 'booking';
  document.documentElement.classList.toggle('booking-mode', nextPage === 'booking');
  emptyPage.setAttribute('aria-label', pageNames[nextPage]);
  if (servicePage) {
    for (const row of servicePage.items) {
      row.hidden = nextFilter !== 'all' && !row.dataset.categories.split(' ').includes(nextFilter);
    }
    for (const button of servicePage.filters) {
      const selected = button.dataset.filter === nextFilter;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
    const selectedFilter = servicePage.filters.find(button => button.dataset.filter === nextFilter);
    servicePage.results.setAttribute('aria-labelledby', selectedFilter.id);
    activeFilter = nextFilter;
    revealFilter(selectedFilter);
  }
  for (const link of pageLinks) {
    const selected = link.dataset.page === nextPage;
    link.classList.toggle('active', selected);
    if (selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
    link.querySelector('img').src = pageIcons[link.dataset.page][selected ? 'selected' : 'normal'];
  }

  document.title = nextPage === 'home' ? 'George Heaton — Портал' : `${pageNames[nextPage]} — George Heaton — Портал`;
  activePage = nextPage;
  window.scrollTo({ top: nextPage === 'home' ? homeScroll : 0, behavior: 'instant' });
  if (nextPage === 'booking') bookingCalendar.open();
}

window.addEventListener('hashchange', renderPage);

function revealFilter(button) {
  const strip = button.parentElement;
  const left = button.offsetLeft - 12;
  const right = button.offsetLeft + button.offsetWidth + 12;
  if (left < strip.scrollLeft) strip.scrollLeft = left;
  else if (right > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = right - strip.clientWidth;
}

function selectFilter(button, page) {
  const hash = button.dataset.filter === 'all' ? `#${page}` : `#${page}/${button.dataset.filter}`;
  // Keep keyboard focus in the selector when returning to the page anchor.
  if (location.hash !== hash) {
    history.pushState(null, '', hash);
    renderPage();
  }
  revealFilter(button);
}

for (const view of servicePages) {
  for (const [index, button] of view.filters.entries()) {
    button.addEventListener('click', () => selectFilter(button, view.page));
    button.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight') target = view.filters[(index + 1) % view.filters.length];
      if (event.key === 'ArrowLeft') target = view.filters[(index - 1 + view.filters.length) % view.filters.length];
      if (event.key === 'Home') target = view.filters[0];
      if (event.key === 'End') target = view.filters.at(-1);
      if (!target) return;
      event.preventDefault();
      target.focus({ preventScroll: true });
      selectFilter(target, view.page);
    });
  }
}

for (const button of document.querySelectorAll('[data-action="catalog"]')) {
  button.addEventListener('click', () => { location.hash = 'catalog'; });
}

document.querySelector('#catalog').addEventListener('click', event => {
  const button = event.target.closest('.catalog-card-select');
  if (!button) return;
  const selected = button.getAttribute('aria-pressed') !== 'true';
  const card = button.closest('.catalog-card');
  const action = selected ? 'Удалить' : 'Выбрать';
  button.setAttribute('aria-pressed', String(selected));
  button.textContent = action;
  button.setAttribute('aria-label', `${action}: ${card.querySelector('.catalog-card-title').textContent}`);
  card.classList.toggle('is-selected', selected);
  updateSelectionSummary();
});

function updateSelectionSummary() {
  const services = [...document.querySelectorAll('.catalog-card.is-selected')].map(card => ({
    price: Number(card.dataset.price),
    minutes: Number(card.dataset.minutes),
  }));
  const summary = formatSelectionSummary(services);
  selectionContainer.hidden = summary.count === 0;
  document.documentElement.classList.toggle('has-selection', summary.count > 0);
  selectionPrice.textContent = summary.price;
  selectionDescription.textContent = summary.description;
}

document.querySelector('#selection-continue').addEventListener('click', () => {
  location.hash = 'booking';
});

const galleryStrip = document.querySelector('.gallery');
let galleryDrag;

galleryStrip.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  galleryDrag = { pointerId: event.pointerId, x: event.clientX, scrollLeft: galleryStrip.scrollLeft, moved: false };
});

window.addEventListener('pointermove', event => {
  if (!galleryDrag || event.pointerId !== galleryDrag.pointerId) return;
  const distance = event.clientX - galleryDrag.x;
  if (!galleryDrag.moved && Math.abs(distance) < 5) return;
  if (!galleryDrag.moved) {
    galleryDrag.moved = true;
    galleryStrip.classList.add('is-dragging');
    galleryStrip.setPointerCapture(event.pointerId);
  }
  event.preventDefault();
  galleryStrip.scrollLeft = galleryDrag.scrollLeft - distance;
});

function finishGalleryDrag(event) {
  if (!galleryDrag || event.pointerId !== galleryDrag.pointerId) return;
  galleryDrag = undefined;
  galleryStrip.classList.remove('is-dragging');
  if (galleryStrip.hasPointerCapture(event.pointerId)) galleryStrip.releasePointerCapture(event.pointerId);
}

window.addEventListener('pointerup', finishGalleryDrag);
window.addEventListener('pointercancel', finishGalleryDrag);
galleryStrip.addEventListener('lostpointercapture', finishGalleryDrag);

document.querySelector('[data-action="booking"]').addEventListener('click', () => {
  location.hash = 'booking';
});

updateSelectionSummary();
renderPage();
