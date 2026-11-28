/** Distâncias geográficas e links do Google Maps. Coordenadas são sempre [lat, lon]. */
import { ROAD_FACTOR } from '../config/constants.js';

const EARTH_RADIUS_KM = 6371;
const toRad = deg => deg * Math.PI / 180;

/** Distância em linha reta (km) entre dois pontos; null se faltar algum. */
export function haversineKm(a, b) {
  if (!a || !b) return null;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Distância estimada por ruas (linha reta × fator). */
export const travelKm = (a, b) => haversineKm(a, b) * ROAD_FACTOR;

/** [lat, lon] de um objeto (sem checar se existem). */
export const latLon = obj => [obj.lat, obj.lon];

export const mapsSearchUrl = (coords, label) =>
  coords
    ? `https://www.google.com/maps/search/?api=1&query=${coords[0]},${coords[1]}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(label || '')}`;

export const mapsDirectionsUrl = (from, to, travelMode) =>
  `https://www.google.com/maps/dir/?api=1&origin=${from[0]},${from[1]}&destination=${to[0]},${to[1]}&travelmode=${travelMode || 'transit'}`;
