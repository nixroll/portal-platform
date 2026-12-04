const homePage = document.querySelector('#home');
const catalogPage = document.querySelector('#catalog');
const emptyPage = document.querySelector('#empty-page');
const pageLinks = [...document.querySelectorAll('[data-page]')];
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const productRows = [...document.querySelectorAll('.product-row')];
const catalogResults = document.querySelector('#catalog-results');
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

function renderPage() {
  const [hash, category] = location.hash.slice(1).split('/');
  const nextPage = Object.hasOwn(pageNames, hash) ? hash : 'home';
  const nextFilter = filterButtons.some(button => button.dataset.filter === category) ? category : 'all';
  if (nextPage === activePage && (nextPage !== 'catalog' || nextFilter === activeFilter)) return;
  if (activePage === 'home' && nextPage !== 'home') homeScroll = window.scrollY;

  homePage.hidden = nextPage !== 'home';
  catalogPage.hidden = nextPage !== 'catalog';
  emptyPage.hidden = nextPage === 'home' || nextPage === 'catalog';
  emptyPage.setAttribute('aria-label', pageNames[nextPage]);
  if (nextPage === 'catalog') {
    for (const row of productRows) {
      row.hidden = nextFilter !== 'all' && !row.dataset.categories.split(' ').includes(nextFilter);
    }
    for (const button of filterButtons) {
      const selected = button.dataset.filter === nextFilter;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
    catalogResults.setAttribute('aria-labelledby', `filter-${nextFilter}`);
    activeFilter = nextFilter;
    revealFilter(filterButtons.find(button => button.dataset.filter === nextFilter));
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
}

window.addEventListener('hashchange', renderPage);

function revealFilter(button) {
  const strip = button.parentElement;
  const left = button.offsetLeft - 12;
  const right = button.offsetLeft + button.offsetWidth + 12;
  if (left < strip.scrollLeft) strip.scrollLeft = left;
  else if (right > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = right - strip.clientWidth;
}

function selectFilter(button) {
  const hash = button.dataset.filter === 'all' ? '#catalog' : `#catalog/${button.dataset.filter}`;
  // Keep keyboard focus in the selector when returning to the #catalog anchor.
  if (location.hash !== hash) {
    history.pushState(null, '', hash);
    renderPage();
  }
  revealFilter(button);
}

for (const [index, button] of filterButtons.entries()) {
  button.addEventListener('click', () => selectFilter(button));
  button.addEventListener('keydown', event => {
    let target;
    if (event.key === 'ArrowRight') target = filterButtons[(index + 1) % filterButtons.length];
    if (event.key === 'ArrowLeft') target = filterButtons[(index - 1 + filterButtons.length) % filterButtons.length];
    if (event.key === 'Home') target = filterButtons[0];
    if (event.key === 'End') target = filterButtons.at(-1);
    if (!target) return;
    event.preventDefault();
    target.focus({ preventScroll: true });
    selectFilter(target);
  });
}

for (const button of document.querySelectorAll('[data-action="catalog"]')) {
  button.addEventListener('click', () => { location.hash = 'catalog'; });
}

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

renderPage();
