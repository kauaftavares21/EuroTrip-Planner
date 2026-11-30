/**
 * Roteamento por hash (#visao, #roteiro…) e renderização da página atual.
 *
 * Cada página é uma função que devolve uma string HTML. Código que precisa do DOM
 * já montado (gráficos, mapa, drag-and-drop) é registrado com `afterRender()` e
 * roda logo depois que o HTML é inserido.
 */
import { $, esc } from '../lib/util.js';
import { formatDateShort, todayISO, diffDays } from '../lib/dates.js';
import { trip, session, SEED } from '../state/store.js';
import { sortedCities, tripDays } from '../model/trip.js';
import { PAGES } from '../pages/index.js';
import { img, cityHero } from './photos.js';

const DEFAULT_ROUTE = 'visao';
const afterRenderQueue = [];

/* Ícones de traço simples (24×24, cor do texto). */
const ICON_PATHS = {
  visao: '<path d="M4 5h7v6H4zM13 5h7v3h-7zM13 10h7v9h-7zM4 13h7v6H4z"/>',
  destinos: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="m3.5 16 5-5 4 4 2.5-2.5 5 5"/><circle cx="15.5" cy="9" r="1.5"/>',
  roteiro: '<rect x="4" y="5" width="16" height="15" rx="1.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  mapa: '<path d="m4 6 5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14"/>',
  orcamento: '<rect x="3.5" y="6" width="17" height="12" rx="1.5"/><path d="M3.5 10h17"/><path d="M7 14.5h3"/>',
  reservas: '<path d="M5 4h14v16l-7-4-7 4z"/>',
  transportes: '<rect x="6" y="3.5" width="12" height="13" rx="3"/><path d="M6 10h12M9 20l1-3.5M15 20l-1-3.5"/><circle cx="9" cy="13.5" r=".6"/><circle cx="15" cy="13.5" r=".6"/>',
  hospedagem: '<path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  checklist: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
  gastronomia: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5a2 2 0 0 0 2 2M9 3v5"/><path d="M17 21V3c-2 1-3 4-3 8h3"/>',
  passeios: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
  dicas: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  config: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
};
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[key] || ''}</svg>`;

/** Menu lateral em grupos: [título do grupo, [[rota, rótulo], …]]. */
const NAV_GROUPS = [
  ['A viagem', [['visao', 'Visão geral'], ['destinos', 'Destinos'], ['roteiro', 'Roteiro dia a dia'], ['mapa', 'Mapa']]],
  ['Dinheiro', [['orcamento', 'Orçamento e gastos'], ['reservas', 'Reservas e links']]],
  ['Logística', [['transportes', 'Transportes'], ['hospedagem', 'Hospedagem'], ['checklist', 'Checklist e documentos']]],
  ['Lá no destino', [['gastronomia', 'Onde e o que comer'], ['passeios', 'Passeios e atrações'], ['dicas', 'Guia de dicas']]],
];

/** Agenda uma função para rodar quando o HTML da página estiver no DOM. */
export function afterRender(fn) {
  afterRenderQueue.push(fn);
}

export const currentRoute = () => {
  const hash = location.hash.slice(1);
  return PAGES[hash] ? hash : DEFAULT_ROUTE;
};

/** Última rota renderizada (definida em watchRoute para evitar ciclo na carga dos módulos). */
let lastRoute = null;

/** Navega para outra rota sem disparar um segundo render pelo `hashchange`. */
export function goTo(route) {
  if (currentRoute() === route) return;
  lastRoute = route;
  location.hash = route;
}

/** Destinos únicos (sem repetir "Madrid (retorno)"). */
function uniqueCities() {
  const seen = new Set();
  return sortedCities().filter(c => {
    const k = c.name.replace(/\s*\(.*\)/, '');
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function countdownBlock() {
  const s = trip.settings;
  if (!s?.start) return '';
  const left = diffDays(todayISO(), s.start);
  const big = left > 0 ? `${left}<small>${left === 1 ? 'dia' : 'dias'}</small>` : left === 0 ? 'Hoje' : 'Em viagem';
  const label = left > 0 ? 'para embarcar' : '';
  return `<div class="trip-card"><div class="cd">${big}</div><div class="cd-l">${label}</div>
    <div class="cd-d">${esc(formatDateShort(s.start))} → ${esc(formatDateShort(s.end))} · ${tripDays()} dias</div></div>`;
}

function citiesBlock() {
  const cities = uniqueCities();
  if (!cities.length) return '';
  return `<div class="nav-group"><h4>Cidades</h4><ul class="nav-cities">${cities.map(c =>
    `<li><a href="#destinos" data-city="${esc(c.id)}"><figure class="th">${img(cityHero(c.name), 's', '')}</figure><span>${esc(c.name.replace(/\s*\(.*\)/, ''))}<small>${esc(c.country || '')}</small></span></a></li>`).join('')}</ul></div>`;
}

function renderNav(route) {
  const link = ([key, label]) =>
    `<li><a href="#${key}"${key === route ? ' aria-current="page"' : ''}>${icon(key)}<span>${esc(label)}</span></a></li>`;
  $('#nav').innerHTML =
    countdownBlock()
    + NAV_GROUPS.map(([title, items]) => `<div class="nav-group"><h4>${esc(title)}</h4><ul>${items.map(link).join('')}</ul></div>`).join('')
    + citiesBlock()
    + `<div class="nav-group nav-foot"><ul>${link(['config', 'Configurações'])}</ul></div>`;
  $('#navTrip').textContent = uniqueCities().map(c => c.name.replace(/\s*\(.*\)/, '')).join(' · ');
}

/** Faixa mostrada no modo db enquanto não há nenhum dado salvo. */
function emptyDataBanner() {
  const isEmpty = session.mode === 'db' && !trip.cities.length && !trip.expenses.length && !trip.activities.length;
  if (!isEmpty) return '';
  const s = SEED.settings;
  return `<div class="banner"><b>Nenhum dado salvo ainda.</b> Comece com o planejamento inicial (${esc(SEED.cities.map(c => c.name).join(', '))}, ${esc(formatDateShort(s.start))} a ${esc(formatDateShort(s.end))}/${esc(s.end.slice(0, 4))}) e edite à vontade, ou cadastre do zero em Configurações. <button class="btn sm pri" data-act="reseed-now">Carregar planejamento inicial</button></div>`;
}

export function render() {
  if (!trip.settings) return;
  const route = currentRoute();
  renderNav(route);
  document.body.dataset.route = route;

  afterRenderQueue.length = 0;
  const scrollY = window.scrollY;
  $('#main').innerHTML = emptyDataBanner() + PAGES[route]();

  for (const fn of afterRenderQueue) {
    try {
      fn();
    } catch (e) {
      console.error(e);
    }
  }
  window.scrollTo(0, scrollY);
}

/** Renderiza no próximo quadro — mas não enquanto um diálogo estiver aberto. */
let frame = 0;
export function scheduleRender() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    if (!$('#dlg').open) render();
  });
}

/** Rola até a cidade escolhida no menu (página Destinos). */
let pendingCity = null;
function scrollToCity() {
  if (!pendingCity) return;
  const el = document.getElementById('city-' + pendingCity);
  pendingCity = null;
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Re-renderiza ao trocar de rota pelo menu ou pelo botão voltar. */
export function watchRoute() {
  lastRoute = currentRoute();
  addEventListener('hashchange', () => {
    if (currentRoute() === lastRoute) return;
    lastRoute = currentRoute();
    render();
    scrollTo(0, 0);
    requestAnimationFrame(scrollToCity);
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-city]');
    if (!a) return;
    pendingCity = a.dataset.city;
    if (currentRoute() === 'destinos') {
      e.preventDefault();
      scrollToCity();
    }
  });
}
