/**
 * Roteamento por hash (#visao, #roteiro…) e renderização da página atual.
 *
 * Cada página é uma função que devolve uma string HTML. Código que precisa do DOM
 * já montado (gráficos, mapa, drag-and-drop) é registrado com `afterRender()` e
 * roda logo depois que o HTML é inserido.
 */
import { NAV_ITEMS } from '../config/constants.js';
import { $, esc } from '../lib/util.js';
import { formatDateShort } from '../lib/dates.js';
import { trip, session, SEED } from '../state/store.js';
import { sortedCities } from '../model/trip.js';
import { PAGES } from '../pages/index.js';

const DEFAULT_ROUTE = 'visao';
const afterRenderQueue = [];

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

function renderNav(route) {
  $('#nav').innerHTML = NAV_ITEMS
    .map(([key, label]) => `<li><a href="#${key}"${key === route ? ' aria-current="page"' : ''}><i></i>${label}</a></li>`)
    .join('');
  $('#navTrip').textContent = `${sortedCities().map(c => c.name).join(' · ')}`;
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

/** Re-renderiza ao trocar de rota pelo menu ou pelo botão voltar. */
export function watchRoute() {
  lastRoute = currentRoute();
  addEventListener('hashchange', () => {
    if (currentRoute() === lastRoute) return;
    lastRoute = currentRoute();
    render();
    scrollTo(0, 0);
  });
}
