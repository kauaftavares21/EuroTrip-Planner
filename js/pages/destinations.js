/** Página "Destinos": cada cidade em fotos — o que ver e o que comer. */
import { esc } from '../lib/util.js';
import { formatDateShort } from '../lib/dates.js';
import { trip } from '../state/store.js';
import { sortedCities, cityNights, colorOfCity } from '../model/trip.js';
import { FOOD_PLACE_TYPES } from '../config/constants.js';
import { pageHeader, emptyState } from '../ui/components.js';
import { cityMedia, matchPhoto, photoCard, heroBanner } from '../ui/photos.js';

const GALLERY_LIMIT = 8;
const baseName = name => name.replace(/\s*\(.*\)/, '');

/** Atrações cadastradas → cartões com foto (as sem foto viram uma lista curta). */
function placesGallery(places, fallbackKeys = []) {
  const withPhoto = [];
  const withoutPhoto = [];
  const used = new Set();
  for (const p of places) {
    const key = matchPhoto(p.name.replace(/^.*?—\s*/, ''));
    if (key && !used.has(key)) {
      used.add(key);
      withPhoto.push(photoCard(key, { title: p.name.replace(/^.*?—\s*/, ''), extra: p.book ? '<em class="tag">reserva obrigatória</em>' : (+p.cost ? '' : '<em class="tag free">grátis</em>') }));
    } else {
      withoutPhoto.push(p.name);
    }
  }
  // Sem nada cadastrado: mostra os clássicos da cidade.
  if (!places.length) fallbackKeys.forEach(k => withPhoto.push(photoCard(k)));

  const shown = withPhoto.slice(0, GALLERY_LIMIT);
  const rest = withoutPhoto;
  const hiddenCount = withPhoto.length - shown.length;
  return (shown.length ? `<div class="gallery">${shown.join('')}</div>` : '')
    + (rest.length || hiddenCount
      ? `<p class="small mut more">Também no plano: ${esc(rest.join(' · '))}${hiddenCount ? `${rest.length ? ' · ' : ''}+${hiddenCount} com foto em <a href="#passeios">Passeios</a>` : ''}</p>`
      : '');
}

/** Pratos típicos da cidade, com o lugar do plano onde provar (se houver). */
function dishesGallery(dishKeys, cityId) {
  if (!dishKeys?.length) return '';
  const food = trip.places.filter(p => FOOD_PLACE_TYPES.includes(p.type) && p.city === cityId);
  const cards = dishKeys.map(key => {
    const where = food.find(p => matchPhoto(p.dish, p.name) === key);
    return photoCard(key, where ? { sub: `prove em ${where.name}` } : {});
  });
  return `<div class="gallery dishes">${cards.join('')}</div>`;
}

function dayTripBlock(name, places) {
  const media = cityMedia(name);
  return `<div class="daytrip"><div class="daytrip-h"><span class="eyebrow">Bate-volta</span><h3>${esc(name)}</h3></div>
    ${placesGallery(places, media?.places)}
    ${media?.dishes?.length ? `<h4 class="lbl">Para provar</h4>${dishesGallery(media.dishes, null)}` : ''}</div>`;
}

function citySection(city, returnStay) {
  const name = baseName(city.name);
  const media = cityMedia(name);
  const places = trip.places.filter(p => p.type === 'atracao' && p.city === city.id && !p.dayTripCity && !/—/.test(p.name));
  const dayTrips = {};
  trip.places
    .filter(p => p.type === 'atracao' && p.city === city.id && (p.dayTripCity || /—/.test(p.name)))
    .forEach(p => {
      const dt = p.dayTripCity || p.name.split('—')[0].trim();
      (dayTrips[dt] ||= []).push(p);
    });

  const nights = cityNights(city) + (returnStay ? cityNights(returnStay) : 0);
  const dates = `${formatDateShort(city.arrive)} – ${formatDateShort(city.depart)}${returnStay ? ` · volta ${formatDateShort(returnStay.arrive)} – ${formatDateShort(returnStay.depart)}` : ''}`;
  const title = `<span class="eyebrow">${esc(city.country || media?.country || '')}</span><h2>${esc(name)}</h2>`;
  const sub = `${esc(dates)} · ${nights} ${nights === 1 ? 'noite' : 'noites'}`;

  return `<section class="dest" id="city-${esc(city.id)}" style="--c:${esc(colorOfCity(city))}">
    ${heroBanner(media?.hero, title, sub, colorOfCity(city))}
    <div class="dest-body">
      <h4 class="lbl">O que ver</h4>
      ${placesGallery(places, media?.places)}
      ${media?.dishes?.length ? `<h4 class="lbl">O que comer</h4>${dishesGallery(media.dishes, city.id)}` : ''}
      ${Object.entries(dayTrips).map(([n, ps]) => dayTripBlock(n, ps)).join('')}
    </div>
  </section>`;
}

export function destinationsPage() {
  const cities = sortedCities();
  const seen = new Map();
  const sections = [];
  for (const c of cities) {
    const k = baseName(c.name);
    if (seen.has(k)) continue;
    const returnStay = cities.find(o => o !== c && baseName(o.name) === k);
    seen.set(k, true);
    sections.push(citySection(c, returnStay));
  }
  return pageHeader('Destinos', 'Cada parada da viagem em fotos: o que ver e o que comer. Clique no © de uma foto para ver autor e licença.')
    + (sections.length ? sections.join('') : emptyState('Cadastre as cidades em Configurações.'));
}
