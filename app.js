const homePage = document.querySelector('#home');
const emptyPage = document.querySelector('#empty-page');
const pageLinks = [...document.querySelectorAll('[data-page]')];
const pageNames = { home: 'Главная', catalog: 'Каталог', map: 'Карта', booking: 'Запись' };
const pageIcons = {
  home: { normal: './assets/nav-home.svg', selected: './assets/imgSafariFill2.svg' },
  catalog: { normal: './assets/imgTag2.svg', selected: './assets/nav-catalog-selected.svg' },
  map: { normal: './assets/imgMap2.svg', selected: './assets/nav-map-selected.svg' },
  booking: { normal: './assets/imgCalendarDay1.svg', selected: './assets/nav-booking-selected.svg' },
};
let activePage;
let homeScroll = 0;

function renderPage() {
  const hash = location.hash.slice(1);
  const nextPage = Object.hasOwn(pageNames, hash) ? hash : 'home';
  if (nextPage === activePage) return;
  if (activePage === 'home') homeScroll = window.scrollY;

  homePage.hidden = nextPage !== 'home';
  emptyPage.hidden = nextPage === 'home';
  emptyPage.setAttribute('aria-label', pageNames[nextPage]);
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
