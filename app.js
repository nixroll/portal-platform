import { formatSelectionSummary } from './selection-summary.js?v=selection-tag-1';
import { createBookingCalendar } from './booking-calendar.js?v=booking-limits-1';

const homePage = document.querySelector('#home');
const selectionContainer = document.querySelector('#selection-container');
const selectionPrice = document.querySelector('#selection-price');
const selectionDescription = document.querySelector('#selection-description');
const pageLinks = [...document.querySelectorAll('[data-page]')];
const anchors = ['home', 'catalog', 'map'];
const sections = anchors.map(id => document.getElementById(id));
const anchorIcons = { home: 'profile', catalog: 'services', map: 'contacts' };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let bookingActive = false;
let homeScroll = 0;
let bookingReturnHash = '#home';
const bookingPage = document.querySelector('#booking');
const bottomNavigation = document.querySelector('.bottom-navigation');
const bookingCalendar = createBookingCalendar(bookingPage, {
  onBack: () => navigate(bookingReturnHash),
});

function highlightAnchor(id) {
  for (const link of pageLinks) {
    const selected = link.dataset.page === id;
    if (link.classList.contains('active') === selected) continue;
    link.classList.toggle('active', selected);
    if (selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
    if (anchorIcons[link.dataset.page]) {
      link.querySelector('img').src = `./assets/portal-nav-${anchorIcons[link.dataset.page]}${selected ? '-selected' : ''}.svg`;
    }
  }
}

function updateScrollNavigation() {
  if (bookingActive) return;
  const atBottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atBottom ? 'map' : sections.filter(section => section.getBoundingClientRect().top <= 96).at(-1)?.id || 'home';
  highlightAnchor(current);
}

// Old public catalog/category and map links remain valid anchors in the new page.
function routeAnchor(hash) {
  const id = hash.replace(/^#/, '').split('/')[0];
  if (id === 'services') return 'catalog';
  if (id === 'contacts') return 'map';
  return anchors.includes(id) ? id : 'home';
}

function renderRoute({ smooth = false, previousHash = '#home' } = {}) {
  const nextBooking = location.hash === '#booking';
  const wasBooking = bookingActive;
  if (nextBooking && !wasBooking) {
    homeScroll = scrollY;
    bookingReturnHash = previousHash || '#home';
  }
  bookingActive = nextBooking;
  homePage.hidden = nextBooking;
  bookingPage.hidden = !nextBooking;
  bottomNavigation.hidden = nextBooking;
  document.documentElement.classList.toggle('booking-mode', nextBooking);
  document.title = nextBooking ? 'Запись — George Heaton — Портал' : 'George Heaton — Портал';
  if (nextBooking) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!wasBooking) bookingCalendar.open();
    return;
  }
  const restore = wasBooking && location.hash === bookingReturnHash;
  const id = routeAnchor(location.hash);
  const top = restore ? homeScroll : id === 'home' ? 0 : Math.max(0, document.getElementById(id).getBoundingClientRect().top + scrollY - 20);
  window.scrollTo({ top, behavior: smooth && !reducedMotion.matches && !restore ? 'smooth' : 'instant' });
  updateScrollNavigation();
}

function navigate(hash) {
  const previousHash = location.hash;
  if (previousHash !== hash) history.pushState(null, '', hash);
  renderRoute({ smooth: true, previousHash });
}

history.scrollRestoration = 'manual';
window.addEventListener('hashchange', event => renderRoute({ previousHash: new URL(event.oldURL).hash }));
let scrollFrame;
window.addEventListener('scroll', () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => { scrollFrame = undefined; updateScrollNavigation(); });
}, { passive: true });
window.addEventListener('resize', updateScrollNavigation);
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(link.getAttribute('href'));
  });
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
  updateScrollNavigation();
}

document.querySelector('#selection-continue').addEventListener('click', () => {
  navigate('#booking');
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
  navigate('#booking');
});

updateSelectionSummary();
renderRoute();
