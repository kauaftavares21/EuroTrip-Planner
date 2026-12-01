/**
 * Consultas sobre a viagem: cidades, lugares, atividades, trechos e hospedagens.
 * Funções puras de leitura sobre `trip` — nenhuma altera o estado.
 */
import { ORIGIN_CITY_ID, INACTIVE_STATUSES, ROAD_FACTOR, CITY_COLOR_TOKENS, OTHER_CITY_COLOR } from '../config/constants.js';
import { trip } from '../state/store.js';
import { diffDays, timeToMinutes } from '../lib/dates.js';
import { haversineKm, travelKm, latLon } from '../lib/geo.js';


/* ---------------- viagem ---------------- */

/** Número de viajantes (padrão 2). */
export const travelers = () => +trip.settings.travelers || 2;

export const tripDays = () => Math.max(1, diffDays(trip.settings.start, trip.settings.end) + 1);

/** Converte um valor na moeda `currency` para reais pela taxa padrão das configurações. */
export const toBRL = (value, currency) => value * (trip.settings.rates?.[currency] || 1);

/* ---------------- cidades ---------------- */

export const findCity = id => trip.cities.find(c => c.id === id);
export const findCityByName = name => trip.cities.find(c => c.name === name);
export const cityName = id => (id === ORIGIN_CITY_ID ? 'Brasil' : findCity(id)?.name || '—');
const cityKey = name => String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\(.*?\)/g, '').trim();
/** Cor da cidade: token da cidade conhecida; senão a cor salva no cadastro; senão neutro. */
export const colorOfCity = city => (city && (CITY_COLOR_TOKENS[cityKey(city.name)] || city.color)) || OTHER_CITY_COLOR;
export const cityColor = id => colorOfCity(findCity(id));
export const cityColorByName = name => cityColor(findCityByName(name)?.id);
export const countryOf = id => (id === ORIGIN_CITY_ID ? 'Brasil' : findCity(id)?.country || 'Geral');

/** Cidades em ordem de chegada. */
export const sortedCities = () => [...trip.cities].sort((a, b) => (a.arrive || '').localeCompare(b.arrive || ''));

export const cityNights = city => Math.max(1, diffDays(city.arrive, city.depart));

/** Países distintos, na ordem em que aparecem no cadastro. */
export const tripCountries = cities => [...new Set([
  ...cities.map(c => c.country),
  ...trip.places.filter(p => p.dayTripCity && p.country).map(p => p.country),
])];

/** Em que cidade a viagem está numa data (ou 'br' antes da partida). */
export function cityIdOnDate(date) {
  const cities = sortedCities();
  const first = cities[0];
  if (first && date < first.arrive) return ORIGIN_CITY_ID;
  const current = cities.filter(c => c.arrive <= date && date < c.depart).pop();
  if (current) return current.id;
  if (date < trip.settings.start) return ORIGIN_CITY_ID;
  return cities.slice(-1)[0]?.id || '';
}

/* ---------------- lugares ---------------- */

export const findPlace = id => trip.places.find(p => p.id === id);
export const placesIn = (cityId, type) => trip.places.filter(p => p.city === cityId && (!type || p.type === type));

/** Primeira hospedagem não cancelada da cidade. */
export const lodgingIn = cityId => trip.places.find(p => p.type === 'hospedagem' && p.city === cityId && p.status !== 'cancelado');

/** Noites de uma hospedagem: pelo check-in/out, ou pelas noites da cidade. */
export function lodgingNights(lodging) {
  if (lodging.checkin && lodging.checkout) return Math.max(1, diffDays(lodging.checkin, lodging.checkout));
  return cityNights(findCity(lodging.city));
}

/** O lugar fecha no dia da semana da data informada? */
export const isClosedOn = (place, weekday) => (place.closed || []).includes(weekday);

/** Distância estimada (km) da hospedagem da cidade até o lugar, ou null. */
export function distanceFromLodging(place) {
  const lodging = lodgingIn(place.city);
  if (!lodging || place.lat == null) return null;
  return travelKm(latLon(lodging), latLon(place));
}

/* ---------------- atividades ---------------- */

/** Coordenadas da atividade: do lugar vinculado, ou as próprias. */
export function activityCoords(activity) {
  const place = findPlace(activity.place);
  if (place && place.lat != null) return [place.lat, place.lon];
  return activity.lat != null ? [activity.lat, activity.lon] : null;
}

export function activityAddress(activity) {
  const place = findPlace(activity.place);
  return activity.addr || place?.addr || place?.name || '';
}

export const byDateTime = (a, b) => (a.date + a.start).localeCompare(b.date + b.start);

/** Atividades de um dia, em ordem de horário. */
export const activitiesOn = date =>
  trip.activities.filter(a => a.date === date).sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

/** Custo por pessoa em reais de uma lista de atividades (ignora canceladas). */
export const activitiesCostBRL = (list, { skipCancelled = true } = {}) =>
  list
    .filter(a => !skipCancelled || a.status !== 'cancelado')
    .reduce((sum, a) => sum + toBRL(+a.cost || 0, a.cur), 0);

/**
 * Estima o deslocamento entre duas atividades consecutivas.
 * Retorna null se faltar coordenada; `long: true` quando são cidades diferentes.
 *   tm = travelmode para o link do Google Maps.
 */
export function estimateHop(from, to) {
  const straightKm = haversineKm(activityCoords(from), activityCoords(to));
  if (straightKm == null) return null;
  if (straightKm > 30) return { km: 0, min: 0, mode: 'longa distância', tm: 'transit', long: true };

  const km = straightKm * ROAD_FACTOR;
  if (km < 0.05) return { km: 0, min: 0, mode: 'mesmo local', tm: 'walking' };
  if (km < 1.6) return { km, min: Math.ceil(km / 4.5 * 60), mode: 'a pé', tm: 'walking' };
  if (km < 12) return { km, min: Math.ceil(10 + km / 20 * 60), mode: 'transporte público', tm: 'transit' };
  return { km, min: Math.ceil(15 + km / 40 * 60), mode: 'trem, ônibus ou táxi', tm: 'transit' };
}

/** Minutos de deslocamento usados ao encadear atividades (10 se não der para estimar). */
export const hopMinutes = (from, to) => estimateHop(from, to)?.min ?? 10;

/* ---------------- trechos (transportes) ---------------- */

/** Custo do trecho para o grupo, com taxas, em reais. */
export const legCostBRL = leg => toBRL((+leg.pricePP || 0) * travelers() + (+leg.extras || 0), leg.cur);

/** Tempo porta a porta: viagem + acesso ao terminal + antecedência. */
export const legDoorToDoor = leg => (+leg.dur || 0) + (+leg.access || 0) + (+leg.advance || 0);

/** Cidades de origem e destino de um trecho (podem ser undefined, ex.: Brasil). */
export const legEndpoints = leg => [findCityByName(leg.from), findCityByName(leg.to)];

export const chosenLegs = () => trip.legs.filter(l => l.chosen);

/** Agrupa as alternativas de cada trecho "Origem → Destino", ordenadas por data. */
export function groupLegs() {
  const groups = new Map();
  for (const leg of trip.legs) {
    const key = `${leg.from} → ${leg.to}`;
    if (!groups.has(key)) groups.set(key, { key, items: [] });
    groups.get(key).items.push(leg);
  }
  return [...groups.values()].sort((a, b) => (a.items[0].date || '').localeCompare(b.items[0].date || ''));
}

/* ---------------- genéricos ---------------- */

/** Status que não contam mais (cancelado/reembolsado). */
export const isActive = item => !INACTIVE_STATUSES.includes(item.status);

/** Já existe uma despesa lançada a partir desta origem? (ex.: 'leg:abc') */
export const hasExpenseFrom = source => trip.expenses.some(e => e.src === source);
