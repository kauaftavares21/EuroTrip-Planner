/** Página "Gastronomia local": pratos típicos, referência de gastos e lugares para comer. */
import { FOOD_PLACE_TYPES, FOOD_SITUATIONS, FOOD_EXPENSE_CATEGORIES, PLACE_TYPES, WEEKDAYS } from '../config/constants.js';
import { esc } from '../lib/util.js';
import { formatMoney, formatDistance } from '../lib/format.js';
import { mapsSearchUrl } from '../lib/geo.js';
import { trip, ui } from '../state/store.js';
import { travelers, cityName, cityColor, cityColorByName, distanceFromLodging } from '../model/trip.js';
import { sumForecastBy } from '../model/finance.js';
import { pageHeader, dot, option, cityOptions, table, userLink, externalLink, emptyState } from '../ui/components.js';
import { bars } from '../ui/charts.js';

const SUPERMARKETS_NOTE = 'Redes para café da manhã, água e lanches: Mercadona, Dia e Carrefour Express (Espanha), Monoprix, Franprix e Carrefour City (França), Coop e Migros (Suíça — onde comer de mercado faz mais diferença), Carrefour, Conad, Esselunga e Pam (Itália). Garrafa de água de 1,5 L sai muito mais barata no mercado do que em quiosques turísticos.';

function filteredPlaces() {
  const f = ui.foodFilter;
  return trip.places.filter(p =>
    FOOD_PLACE_TYPES.includes(p.type) &&
    (!f.city || p.city === f.city) &&
    (!f.sit || (p.tags || '').toLowerCase().includes(f.sit)));
}

function referenceCards() {
  const dishes = (trip.dishes || []).map(d => `<p><b>${esc(d.country)}:</b> ${esc(d.items)}</p>`).join('');
  const foodByCity = sumForecastBy(
    trip.expenses.filter(e => FOOD_EXPENSE_CATEGORIES.includes(e.cat)),
    e => (e.city ? cityName(e.city) : 'Geral'));

  return `<div class="g2"><div class="card"><h2>Pratos típicos para provar</h2>${dishes}</div>
      <div class="card"><h2>Orçamento diário de referência</h2><p class="small">Para o casal, estilo econômico: café da manhã de padaria €8–12 · almoço (menú del día / formule déjeuner / pizza al taglio) €20–30 · jantar simples €35–50 · cafés e lanches €8–12. <span class="est">Faixas estimadas.</span></p>${bars(foodByCity, 0, cityColorByName)}</div></div>`;
}

const PLACE_COLUMNS = [
  { h: 'Lugar', f: p => `<b>${esc(p.name)}</b><br><span class="small mut">${esc(PLACE_TYPES[p.type].label)}${p.cuisine ? ' · ' + esc(p.cuisine) : ''}</span>` },
  { h: 'Cidade', f: p => `${dot(cityColor(p.city))}${esc(cityName(p.city))}` },
  { h: 'Peça', f: p => esc(p.dish || '—') },
  { h: 'Por pessoa', n: 1, f: p => `${esc(p.price)} ${+p.cost ? formatMoney(p.cost, p.cur) : ''}` },
  { h: 'Casal', n: 1, f: p => (+p.cost ? formatMoney(p.cost * travelers(), p.cur) : '—') },
  {
    h: 'Da hospedagem', n: 1,
    f: p => {
      const km = distanceFromLodging(p);
      return km == null ? '—' : formatDistance(km);
    },
  },
  { h: 'Situações', f: p => esc(p.tags || '') },
  { h: 'Horário', f: p => `${esc(p.hours || 'verificar')}${(p.closed || []).length ? `<br><span class="small mut">fecha ${p.closed.map(i => WEEKDAYS[i]).join(', ')}</span>` : ''}` },
  { h: 'Links', f: p => `${p.url ? userLink(p.url, 'site') + ' ' : ''}${externalLink(mapsSearchUrl(p.lat != null ? [p.lat, p.lon] : null, p.addr || p.name), 'mapa')}<br><span class="est">${esc(p.src)}</span>` },
  { h: '', f: p => `<button class="btn sm" data-act="edit-place" data-id="${esc(p.id)}">Editar</button> <button class="btn sm ghost" data-act="toact" data-id="${esc(p.id)}">+ Roteiro</button>` },
];

export function foodPage() {
  const f = ui.foodFilter;
  const list = filteredPlaces();
  const filters = `<div class="filters"><select data-f="food.city" aria-label="Cidade">${cityOptions(f.city)}</select><select data-f="food.sit" aria-label="Situação">${option('', 'Todas as situações', f.sit)}${FOOD_SITUATIONS.map(s => option(s, s, f.sit)).join('')}</select></div>`;

  return pageHeader('Gastronomia local e alimentação econômica', 'Comida típica gastando pouco: mercados, padarias, balcões e menus do dia. <span class="est">Preços médios estimados; horários devem ser verificados antes.</span>', `<button class="btn pri" data-act="new-food">+ Lugar para comer</button>`)
    + referenceCards()
    + `<div class="card sec">${filters}`
    + (list.length ? table(PLACE_COLUMNS, list) : emptyState('Nada encontrado com esses filtros.'))
    + `</div><div class="card sec"><h2>Supermercados</h2><p>${SUPERMARKETS_NOTE}</p></div>`;
}
