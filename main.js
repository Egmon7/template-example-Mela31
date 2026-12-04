import { createShowcase } from './bottle.js';

// ---------------- Boissons ----------------
// img : photo PNG (fond transparent) -> bouteille 3D générée automatiquement
// liquid : couleur du halo derrière la bouteille
// height : hauteur 3D (la canette est plus petite)
const BEERS = [
  { id: 'heineken', name: 'Heineken',   liquid: '#1f8a3b', img: 'images/heineken.png', height: 4.5 },
  { id: 'castel',   name: 'Castel',     liquid: '#f2c53d', img: 'images/castel.png',   height: 4.5 },
  { id: 'legende',  name: 'Legend',     liquid: '#a8611a', img: 'images/legende.png',  height: 4.6 },
  { id: 'beaufort', name: 'Beaufort',   liquid: '#2f6e3f', img: 'images/beaufort.png', height: 4.6 },
  { id: 'exo',      name: 'Exo Mix',    liquid: '#e0607e', img: 'images/exo.png',      height: 3.4 },
  { id: 'turbo',    name: 'Turbo King', liquid: '#4a2118', img: 'images/turbo.png',    height: 4.6 },
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const beer = (id) => BEERS.find((b) => b.id === id) ?? BEERS[0];
const fmt = new Intl.NumberFormat('fr-FR');

// ---------------- Halo = couleur de la boisson affichée ----------------
const setHalo = (id) => $('.halo').style.setProperty('--halo', beer(id).liquid);
setHalo(BEERS[0].id);

// ---------------- Bouteilles 3D (fixes, défilent toutes seules) ----------------
createShowcase($('#bottle'), {
  beers: BEERS,
  startId: BEERS[0].id,
  getProgress: () => 0,
  onChange: setHalo,
});

// Sur téléphone, la bouteille s'estompe derrière le contenu après le haut de page
const viewer = $('#viewer');
const onScroll = () => viewer.classList.toggle('dim', scrollY > innerHeight * 0.45);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------------- Menu burger (téléphone) ----------------
const burger = $('#burger');
const menu = $('#mobileMenu');
const setMenu = (open) => {
  burger.setAttribute('aria-expanded', String(open));
  burger.classList.toggle('open', open);
  menu.classList.toggle('open', open);
};
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
$$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

// ---------------- Apparition des cartes au scroll ----------------
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '-60px' });
$$('.reveal').forEach((el) => io.observe(el));

// ---------------- La communauté en chiffres (compteurs animés) ----------------
const countUp = (el) => {
  const end = Number(el.dataset.count), t0 = performance.now(), dur = 1600;
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / dur);
    el.textContent = fmt.format(Math.round(end * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const statsIO = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { countUp(e.target); statsIO.unobserve(e.target); }
}), { threshold: 0.6 });
$$('[data-count]').forEach((el) => statsIO.observe(el));

// ---------------- Carte de Kinshasa (lieux et publications FICTIFS) ----------------
const PLACES = [
  { name: 'Gombe', lat: -4.3030, lng: 15.3060, posts: [
    { who: 'Grâce M.', drink: 'heineken', when: 'Aujourd’hui, 19 h 40', text: 'Afterwork sur le boulevard, on est cinq.' },
    { who: 'Patrick K.', drink: 'castel', when: 'Hier, 21 h 10', text: 'Petite terrasse tranquille avant de rentrer.' },
    { who: 'Divine N.', drink: 'exo', when: 'Mardi, 22 h 30', text: 'Anniversaire de Ruth, ambiance au top.' } ] },
  { name: 'Matonge', lat: -4.3335, lng: 15.3165, posts: [
    { who: 'Junior T.', drink: 'turbo', when: 'Aujourd’hui, 20 h 05', text: 'Matonge un vendredi, pas besoin d’en dire plus.' },
    { who: 'Merveille B.', drink: 'legende', when: 'Hier, 23 h 15', text: 'Concert live, la Legend bien fraîche.' } ] },
  { name: 'Bandalungwa', lat: -4.3420, lng: 15.2870, posts: [
    { who: 'Christelle O.', drink: 'beaufort', when: 'Jeudi, 18 h 50', text: 'Retrouvailles avec les anciens du lycée.' } ] },
  { name: 'Kintambo', lat: -4.3265, lng: 15.2725, posts: [
    { who: 'Héritier L.', drink: 'castel', when: 'Mercredi, 20 h 30', text: 'Match à la télé, la salle était pleine.' },
    { who: 'Grâce M.', drink: 'heineken', when: 'Lundi, 19 h 00', text: 'Premier jour du défi, c’est parti.' } ] },
  { name: 'Limete', lat: -4.3700, lng: 15.3450, posts: [
    { who: 'Benjamin S.', drink: 'turbo', when: 'Hier, 22 h 00', text: 'Soirée entre collègues après la clôture.' },
    { who: 'Ruth A.', drink: 'exo', when: 'Mardi, 21 h 45', text: 'On a fini sur la piste de danse.' } ] },
  { name: 'Lingwala', lat: -4.3215, lng: 15.2985, posts: [
    { who: 'Patrick K.', drink: 'beaufort', when: 'Jeudi, 17 h 30', text: 'Pause rapide entre deux rendez-vous.' } ] },
  { name: 'Ngaliema', lat: -4.3580, lng: 15.2500, posts: [
    { who: 'Nadia W.', drink: 'heineken', when: 'Mercredi, 19 h 20', text: 'Vue sur le fleuve, coucher de soleil parfait.' } ] },
  { name: 'Lemba', lat: -4.4010, lng: 15.3190, posts: [
    { who: 'Junior T.', drink: 'legende', when: 'Lundi, 21 h 00', text: 'Avec les potes du campus.' } ] },
  { name: 'Masina', lat: -4.3850, lng: 15.3920, posts: [
    { who: 'Merveille B.', drink: 'castel', when: 'Mardi, 20 h 15', text: 'Barbecue en famille, tout le quartier était là.' } ] },
];

function showPosts(place) {
  const n = place.posts.length;
  $('#posts').innerHTML = `
    <p class="posts__head"><strong>${place.name}</strong> · ${n} publication${n > 1 ? 's' : ''}</p>
    <ul class="posts__list">
      ${place.posts.map((p) => `
        <li class="post">
          <img class="post__img" src="${beer(p.drink).img}" alt="${beer(p.drink).name}" loading="lazy" />
          <div>
            <p class="post__meta"><strong>${p.who}</strong> · ${beer(p.drink).name}</p>
            <p class="post__text">${p.text}</p>
            <p class="post__when">${p.when}</p>
          </div>
        </li>`).join('')}
    </ul>`;
}

if (window.L) {
  const map = L.map('map', { scrollWheelZoom: false }).setView([-4.345, 15.315], 12);
  // Fond OpenStreetMap (assombri en CSS pour coller au thème)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  let active = null;
  PLACES.forEach((place, i) => {
    const icon = L.divIcon({ className: '', html: `<span class="pin">${place.posts.length}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] });
    const marker = L.marker([place.lat, place.lng], { icon, title: place.name }).addTo(map);
    marker.bindTooltip(place.name, { direction: 'top', offset: [0, -14] });
    const select = () => {
      active?.getElement()?.querySelector('.pin')?.classList.remove('on');
      marker.getElement()?.querySelector('.pin')?.classList.add('on');
      active = marker;
      showPosts(place);
    };
    marker.on('click', select);
    if (i === 0) select();
  });
} else {
  $('#map').textContent = 'La carte n’a pas pu être chargée.';
}

// ---------------- Classement (données FICTIVES) ----------------
const MEMBERS = [
  { name: 'Grâce M.', days: 4, count: 12 },
  { name: 'Junior T.', days: 4, count: 10 },
  { name: 'Patrick K.', days: 4, count: 9 },
  { name: 'Merveille B.', days: 3, count: 8 },
  { name: 'Divine N.', days: 3, count: 6 },
];
$('#rankBody').innerHTML = MEMBERS.map((m, i) =>
  `<tr><td>${i + 1}</td><td>${m.name}</td><td>${m.days}</td><td>${m.count}</td></tr>`).join('');

// Participations de la semaine (lundi -> dimanche) ; les jours à venir restent vides
const WEEK = [142, 168, 155, 201, 96, 0, 0];
const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const today = (new Date().getDay() + 6) % 7; // 0 = lundi
const max = Math.max(...WEEK);
$('#week').innerHTML = WEEK.map((v, i) => {
  const future = i > today;
  const h = future ? 0 : Math.max(4, (v / max) * 100);
  return `<div class="week__day${i === today ? ' is-today' : ''}${future ? ' is-future' : ''}">
    <span class="week__val">${future ? '—' : v}</span>
    <span class="week__bar"><span style="height:${h}%"></span></span>
    <span class="week__label">${DAYS[i]}</span>
  </div>`;
}).join('');
const sinceMonday = WEEK.slice(0, today + 1).reduce((a, b) => a + b, 0);
$('#weekTotal').textContent = `${fmt.format(sinceMonday)} participations depuis lundi`;

// ---------------- Footer ----------------
$('#year').textContent = new Date().getFullYear();
