// ============ LISTA SERII (galeria z podkategoriami) ============
// Każda seria ma: kategorię, slug (folder), tytuł, liczbę zdjęć, prefiks plików, opcjonalnie size.
// Kliknięcie w serię otwiera lightbox, który przewija po wszystkich zdjęciach z tej serii.

const series = [
  // === KONCERTY ===
  { cat: 'koncerty', folder: 'koncert-chivas',              prefix: 'chivas',       count: 6, label: 'Chivas',                     },
  { cat: 'koncerty', folder: 'koncert-kinnyzimmer-firsthate', prefix: 'kinnyfirst', count: 7, label: 'Kinny Zimmer | First Hate' },
  { cat: 'koncerty', folder: 'koncert-loboda-kult',         prefix: 'lobodakult',   count: 5, label: 'Loboda | Kult' },

  // === IMPREZY ===
  { cat: 'imprezy',  folder: 'imprezy-okolicznosciowe',     prefix: 'okolicznosciowe', count: 7, label: 'Okolicznościowe' },
  { cat: 'imprezy',  folder: 'imprezy-studniowki-polmetki', prefix: 'studniowki',   count: 11, label: 'Studniówki | Półmetki', },
  { cat: 'imprezy',  folder: 'imprezy-18-stki',             prefix: '18stki',       count: 10, label: '18-stki' },

  // === STUDIO | PROJEKT CIAŁO ===
  { cat: 'studio',   folder: 'studio-nos',        prefix: 'nos',       count: 3, label: 'Nos',  },
  { cat: 'studio',   folder: 'studio-jezyk',      prefix: 'jezyk',     count: 1, label: 'Język', },
  { cat: 'studio',   folder: 'studio-zebra',      prefix: 'zebra',     count: 2, label: 'Żebra' },
  { cat: 'studio',   folder: 'studio-blizna',     prefix: 'blizna',    count: 5, label: 'Blizna' },
  { cat: 'studio',   folder: 'studio-udo-lydka',  prefix: 'udolydka',  count: 5, label: 'Uda | Łydka' },
  { cat: 'studio',   folder: 'studio-oko',        prefix: 'oko',       count: 1, label: 'Oko',  },
  { cat: 'studio',   folder: 'studio-wystawa',    prefix: 'wystawa',   count: 3, label: 'Wystawa' },
  { cat: 'studio',   folder: 'studio-portrety',   prefix: 'portrety',  count: 5, label: 'Portrety' }
];
// Polska odmiana słowa "zdjęcie" w zależności od liczby
function pluralPhotos(n) {
  if (n === 1) return 'zdjęcie';
  const lastTwo = n % 100;
  const last = n % 10;
  // 12, 13, 14 to wyjątki - mówimy "zdjęć", nie "zdjęcia"
  if (lastTwo >= 12 && lastTwo <= 14) return 'zdjęć';
  if (last >= 2 && last <= 4) return 'zdjęcia';
  return 'zdjęć';
}

// Funkcja: generuje listę wszystkich zdjęć z danej serii
function getSeriesPhotos(serie) {
  const photos = [];
  for (let i = 1; i <= serie.count; i++) {
    photos.push('zdjecia/' + serie.folder + '/' + serie.prefix + '-' + i + '.jpg');
  }
  return photos;
}

// ============ HERO SLIDESHOW ============
const slides = document.querySelectorAll('.hero-slide');
const dotsContainer = document.getElementById('hero-dots');
let currentSlide = 0;

slides.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'hero-dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', 'Slajd ' + (i + 1));
  dot.addEventListener('click', () => goToSlide(i));
  dotsContainer.appendChild(dot);
});

function goToSlide(idx) {
  slides[currentSlide].classList.remove('active');
  document.querySelectorAll('.hero-dot')[currentSlide].classList.remove('active');
  currentSlide = idx;
  slides[currentSlide].classList.add('active');
  document.querySelectorAll('.hero-dot')[currentSlide].classList.add('active');
}

setInterval(() => goToSlide((currentSlide + 1) % slides.length), 4500);

// ============ GALERIA SERII ============
const grid = document.getElementById('grid');
const lb = document.getElementById('lb');
const lbImg = document.getElementById('lb-img');
let currentSeriesPhotos = [];
let currentIdx = 0;

function render(category) {
  grid.innerHTML = '';
  const visible = category === 'all' ? series : series.filter(s => s.cat === category);
  visible.forEach((serie) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    const cover = 'zdjecia/' + serie.folder + '/' + serie.prefix + '-1.jpg';
    tile.innerHTML =
      '<img src="' + cover + '" alt="' + serie.label + '" loading="lazy">' +
      '<div class="tile-gradient"></div>' +
      '<div class="tile-arrow">→</div>' +
      '<div class="tile-info">' +
        '<div class="tile-title">' + serie.label + '</div>' +
        '<div class="tile-count">' + serie.count + ' ' + pluralPhotos(serie.count) + '</div>' +
      '</div>' +
      '<div class="tile-mask"></div>';
    tile.addEventListener('click', () => openSeries(serie));
    grid.appendChild(tile);

    // Po załadowaniu obrazka ustawiamy proporcje kafelka według proporcji zdjęcia
    const img = tile.querySelector('img');
    img.onload = () => {
      const ratio = img.naturalWidth / img.naturalHeight;
      tile.style.aspectRatio = ratio;
    };
    // Jeśli obrazek już jest w cache i się załadował przed dodaniem listenera:
    if (img.complete && img.naturalWidth > 0) {
      tile.style.aspectRatio = img.naturalWidth / img.naturalHeight;
    }
  });
  setTimeout(() => {
    document.querySelectorAll('.tile').forEach((t, i) => {
      setTimeout(() => t.classList.add('revealed'), i * 110);
    });
  }, 100);
}

// ============ LIGHTBOX (po serii) ============
function openSeries(serie) {
  currentSeriesPhotos = getSeriesPhotos(serie);
  currentIdx = 0;
  lbImg.src = currentSeriesPhotos[0];
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLb() {
  lb.classList.remove('open');
  document.body.style.overflow = '';
}

function navLb(dir) {
  currentIdx = (currentIdx + dir + currentSeriesPhotos.length) % currentSeriesPhotos.length;
  lbImg.src = currentSeriesPhotos[currentIdx];
}

document.getElementById('lb-close').addEventListener('click', closeLb);
document.getElementById('lb-prev').addEventListener('click', () => navLb(-1));
document.getElementById('lb-next').addEventListener('click', () => navLb(1));
lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });

document.addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowLeft') navLb(-1);
  if (e.key === 'ArrowRight') navLb(1);
});

// ============ FILTROWANIE KATEGORII ============
document.querySelectorAll('.cat-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    render(tab.dataset.cat);
  });
});

// ============ FORMULARZ ============
document.getElementById('contact-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const button = form.querySelector('button');
  const originalText = button.textContent;
  button.textContent = 'Wysyłam...';
  button.disabled = true;

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    });
    if (response.ok) {
      button.textContent = 'Wysłano - dziękuję!';
      form.reset();
      setTimeout(() => {
        button.textContent = originalText;
        button.disabled = false;
      }, 4000);
    } else {
      throw new Error('Coś poszło nie tak');
    }
  } catch (err) {
    button.textContent = 'Błąd - spróbuj ponownie';
    button.disabled = false;
    setTimeout(() => { button.textContent = originalText; }, 4000);
  }
});
// ============ START ============
render('all');