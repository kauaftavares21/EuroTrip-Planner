/** Página "Passeios e atrações": atrações por cidade, com ingresso, reserva e fechamento. */
import { WEEKDAYS } from '../config/constants.js';
import { esc } from '../lib/util.js';
import { formatDateShort } from '../lib/dates.js';
import { formatMoney } from '../lib/format.js';
import { mapsSearchUrl } from '../lib/geo.js';
import { trip } from '../state/store.js';
import { travelers, sortedCities, placesIn } from '../model/trip.js';
import { pageHeader, cardHeader, cityCardOpen, table, userLink, externalLink, emptyState } from '../ui/components.js';

/** Onde a atração já está no roteiro (link para o dia) ou botão para adicionar. */
function itineraryCell(place) {
  const act = trip.activities.find(x => x.place === place.id);
  return act
    ? `<a href="#roteiro" data-act="goday" data-d="${act.date}">${esc(formatDateShort(act.date))} ${esc(act.start)}</a>`
    : `<button class="btn sm ghost" data-act="toact" data-id="${esc(place.id)}">Adicionar</button>`;
}

const COLUMNS = [
  { h: 'Atração', f: p => `<b>${esc(p.name)}</b><br><span class="small mut">${esc(p.desc)}</span>` },
  { h: 'Ingresso pp', n: 1, f: p => (+p.cost ? formatMoney(p.cost, p.cur) : 'grátis') },
  { h: 'Casal', n: 1, f: p => (+p.cost ? formatMoney(p.cost * travelers(), p.cur) : '—') },
  { h: 'Reserva', f: p => (p.book ? '<b>obrigatória</b>' : '—') },
  { h: 'Fecha', f: p => (p.closed || []).map(i => WEEKDAYS[i]).join(', ') || '—' },
  { h: 'Chuva', f: p => (p.indoor ? 'coberto' : 'ao ar livre') },
  { h: 'No roteiro', f: itineraryCell },
  { h: 'Links', f: p => `${userLink(p.url, 'fonte')} ${externalLink(mapsSearchUrl(p.lat != null ? [p.lat, p.lon] : null, p.addr || p.name), 'mapa')}` },
  { h: '', f: p => `<button class="btn sm" data-act="edit-place" data-id="${esc(p.id)}">Editar</button>` },
];

function cityCard(city) {
  const attractions = placesIn(city.id, 'atracao');
  // Soma simples dos ingressos; atenção: mistura moedas se a cidade não usa euro.
  const total = attractions.reduce((s, p) => s + (+p.cost || 0), 0);
  return cityCardOpen(city.color)
    + cardHeader(city.name, `<span class="small mut">${attractions.length} atrações · ${formatMoney(total, 'EUR')} por pessoa se fizer todas</span>`)
    + (attractions.length ? table(COLUMNS, attractions) : emptyState('Sem atrações cadastradas.'))
    + `</div>`;
}

export function attractionsPage() {
  return pageHeader('Passeios e atrações', 'Ingressos, reservas obrigatórias, dias de fechamento e alternativas cobertas para dias de chuva.', `<button class="btn pri" data-act="new-attr">+ Atração</button>`)
    + sortedCities().map(cityCard).join('');
}
