const dialog = document.querySelector('.detail-dialog');
const title = document.querySelector('#dialog-title');
const content = document.querySelector('#dialog-content');
const services = [...document.querySelectorAll('.service')];
const mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Минск, проспект Победителей, 57');
let returnFocus;
let photoIndex = 0;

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
  if (dialog.open) dialog.close();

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

  document.title = nextPage === 'home' ? 'Алексей Гезов — Портал' : `${pageNames[nextPage]} — Алексей Гезов — Портал`;
  activePage = nextPage;
  window.scrollTo({ top: nextPage === 'home' ? homeScroll : 0, behavior: 'instant' });
}

window.addEventListener('hashchange', renderPage);

const galleryStrip = document.querySelector('.gallery');
let galleryDrag;
let suppressPhotoClick = false;

galleryStrip.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  suppressPhotoClick = false;
  galleryDrag = { pointerId: event.pointerId, x: event.clientX, scrollLeft: galleryStrip.scrollLeft, moved: false };
});

window.addEventListener('pointermove', event => {
  if (!galleryDrag || event.pointerId !== galleryDrag.pointerId) return;
  const distance = event.clientX - galleryDrag.x;
  if (!galleryDrag.moved && Math.abs(distance) < 5) return;
  if (!galleryDrag.moved) {
    galleryDrag.moved = true;
    suppressPhotoClick = true;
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
galleryStrip.addEventListener('click', event => {
  if (!suppressPhotoClick || event.detail === 0) return;
  suppressPhotoClick = false;
  event.preventDefault();
  event.stopPropagation();
}, true);

function openDialog(heading, children) {
  if (!dialog.open) returnFocus = document.activeElement;
  title.textContent = heading;
  content.replaceChildren(...children);
  if (!dialog.open) dialog.showModal();
}

function paragraph(text) {
  const p = document.createElement('p');
  p.className = 'dialog-copy';
  p.textContent = text;
  return p;
}

function contacts() {
  const link = document.createElement('a');
  link.className = 'dialog-link';
  link.href = mapUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Открыть на карте';
  openDialog('Контакты', [paragraph('Алексей Гезов'), paragraph('Минск, пр-т Победителей, 57'), link]);
}

function serviceList() {
  const list = document.createElement('div');
  list.className = 'service-list';
  for (const service of services) list.append(service.cloneNode(true));
  openDialog('Все услуги', [list]);
}

function serviceDetail(index) {
  const service = services[index];
  if (!service) return;
  const contact = document.createElement('button');
  contact.type = 'button';
  contact.className = 'pill primary';
  contact.textContent = 'Контакты мастера';
  contact.addEventListener('click', contacts);
  openDialog(service.querySelector('.service-name').textContent, [
    paragraph(`${service.querySelector('.service-duration').textContent} · ${service.querySelector('.price').textContent}`),
    paragraph('Онлайн-запись пока недоступна.'), contact,
  ]);
}

function gallery(index = 0) {
  photoIndex = (index + 3) % 3;
  const photo = document.createElement('img');
  photo.className = 'dialog-photo';
  photo.src = './assets/imgImage.png';
  photo.alt = `Работа Алексея Гезова, фото ${photoIndex + 1}`;
  const controls = document.createElement('div');
  controls.className = 'photo-controls';
  const previous = document.createElement('button');
  previous.type = 'button';
  previous.textContent = 'Назад';
  previous.addEventListener('click', () => gallery(photoIndex - 1));
  const next = document.createElement('button');
  next.type = 'button';
  next.textContent = 'Далее';
  next.addEventListener('click', () => gallery(photoIndex + 1));
  const counter = document.createElement('span');
  counter.textContent = `${photoIndex + 1} / 3`;
  controls.append(previous, counter, next);
  openDialog('Работы', [photo, controls]);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action], [data-service], [data-photo], [data-social]');
  if (!button) return;
  if (button.hasAttribute('data-service')) return serviceDetail(Number(button.dataset.service));
  if (button.hasAttribute('data-photo')) return gallery(Number(button.dataset.photo));
  if (button.hasAttribute('data-social')) return openDialog(button.dataset.social, [paragraph('Ссылка на профиль мастера появится здесь позже.')]);
  switch (button.dataset.action) {
    case 'booking': location.hash = 'booking'; break;
    case 'services': serviceList(); break;
    case 'contacts': contacts(); break;
    case 'gallery': gallery(); break;
  }
});

document.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => returnFocus?.focus());
dialog.addEventListener('keydown', event => {
  if (!content.querySelector('.dialog-photo')) return;
  if (event.key === 'ArrowLeft') { event.preventDefault(); gallery(photoIndex - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); gallery(photoIndex + 1); }
});

renderPage();
