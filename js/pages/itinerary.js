/**
 * Página "Roteiro e cronograma", com cinco visualizações:
 * agenda diária, lista, linha do tempo, calendário e por cidade.
 */
import {
  ACTIVITY_CATEGORIES, ACTIVITY_STATUSES, ACTIVITY_COLORS, DEFAULT_ACTIVITY_COLOR, LIGHT_ACTIVITY_CATEGORIES, ITINERARY_VIEWS, WEEKDAYS,
  MONTHS, PLACE_TYPES, FOOD_PLACE_TYPES,
} from '../config/constants.js';
import { $, esc } from '../lib/util.js';
import {
  todayISO, toISODate, dateRange, weekdayOf, formatDateLong, formatDateShort, timeToMinutes, endTime,
} from '../lib/dates.js';
import { formatBRL, formatMoney, formatDuration, formatDistance, decimalFormat } from '../lib/format.js';
import { travelKm, mapsSearchUrl, mapsDirectionsUrl, latLon } from '../lib/geo.js';
import { trip, ui } from '../state/store.js';
import {
  travelers, sortedCities, cityName, cityColor, colorOfCity, cityIdOnDate, findPlace, lodgingIn, activitiesOn, activityCoords,
  activityAddress, activitiesCostBRL, estimateHop, byDateTime, isClosedOn, hasExpenseFrom,
} from '../model/trip.js';
import { pageHeader, cardHeader, cityCardOpen, dot, statusPill, option, cityOptions, table, userLink, externalLink, emptyState } from '../ui/components.js';
import { afterRender } from '../ui/render.js';
import { reorderActivities } from '../actions/itinerary.js';

const activityColor = cat => ACTIVITY_COLORS[cat] || DEFAULT_ACTIVITY_COLOR;

/** Categorias cujo custo já é lançado por outro caminho (não mostram "Lançar no orçamento"). */
const CATEGORIES_WITH_OWN_EXPENSE = ['Alimentação', 'Transporte', 'Hospedagem'];

/** Destaca o destino de um bate-volta sem mudar a cidade-base da hospedagem. */
function dayTripOn(date) {
  const activity = activitiesOn(date).find(item => findPlace(item.place)?.dayTripCity);
  if (!activity) return null;
  const place = findPlace(activity.place);
  return { city: place.dayTripCity, country: place.country || '', base: cityName(cityIdOnDate(date)) };
}

function dayLabel(date, compact = false) {
  const tripDay = dayTripOn(date);
  return tripDay
    ? `${tripDay.city} · bate-volta${compact ? '' : ` (base: ${tripDay.base})`}`
    : cityName(cityIdOnDate(date));
}

/* =============== agenda diária =============== */

function dayChips(days) {
  return `<div class="days">${days.map(d => {
    const cityId = cityIdOnDate(d);
    const count = trip.activities.filter(a => a.date === d).length;
    return `<button aria-pressed="${ui.day === d}" data-act="day" data-d="${d}" style="--c:${esc(cityColor(cityId))}"><b>${esc(formatDateLong(d))}</b>${esc(dayLabel(d, true))} · ${count}</button>`;
  }).join('')}</div>`;
}

/** Linha entre duas atividades com distância, tempo e link da rota. */
function hopRow(prev, act, hop) {
  if (hop.long) return `<li class="hop">trecho entre cidades — detalhes em <a href="#transportes">Transportes</a></li>`;

  const freeMinutes = timeToMinutes(act.start) - (timeToMinutes(prev.start) + (+prev.dur || 0));
  const route = hop.min
    ? `${formatDistance(hop.km)} · ~${hop.min} min ${esc(act.mode || hop.mode)} <span class="est">(estim.)</span> · ${externalLink(mapsDirectionsUrl(activityCoords(prev), activityCoords(act), hop.tm), 'rota ↗')}`
    : 'mesmo local';
  const warning = freeMinutes < hop.min ? ` · <b style="color:var(--alert)">tempo insuficiente (${freeMinutes} min livres)</b>` : '';
  return `<li class="hop">${route}${warning}</li>`;
}

function activityCard(act) {
  const place = findPlace(act.place);
  const coords = activityCoords(act);
  const weekday = weekdayOf(act.date);
  const closed = place && isClosedOn(place, weekday);
  const inBudget = hasExpenseFrom('act:' + act.id) || (place && hasExpenseFrom('place:' + place.id));
  const bookingUrl = act.url || place?.url;
  const canSendToBudget = +act.cost && !inBudget && !CATEGORIES_WITH_OWN_EXPENSE.includes(act.cat);
  const id = esc(act.id);

  const tripDestination = place?.dayTripCity
    ? `<b>${esc(place.dayTripCity)}${place.country ? `, ${esc(place.country)}` : ''} · bate-volta</b> · `
    : '';
  const meta = `${tripDestination}${esc(act.cat)} · ${esc(activityAddress(act))}`
    + ` | ${externalLink(mapsSearchUrl(coords, activityAddress(act) || act.name), 'mapa')}`
    + (bookingUrl ? ' · ' + userLink(bookingUrl, 'reserva/ingresso ↗') : '');
  const cost = (+act.cost ? `${formatMoney(act.cost, act.cur)} por pessoa · <b>${formatMoney(act.cost * travelers(), act.cur)}</b> casal` : 'Gratuito / sem custo direto')
    + (place?.book ? ' · <b>exige reserva</b>' : '')
    + (place?.indoor ? ' · coberto' : '');
  const notes = (closed ? `<div class="alert bad small" style="margin-top:6px">Este local costuma fechar às ${WEEKDAYS[weekday]}s.</div>` : '')
    + (act.rain ? `<div class="meta">☂ Chuva: ${esc(act.rain)}</div>` : '')
    + (act.notes ? `<div class="est">${esc(act.notes)}</div>` : '');
  const buttons = `<button class="btn sm" data-act="edit-act" data-id="${id}">Editar</button>`
    + `<button class="btn sm ghost" data-act="mv" data-id="${id}" data-dir="-1" aria-label="Subir">↑</button>`
    + `<button class="btn sm ghost" data-act="mv" data-id="${id}" data-dir="1" aria-label="Descer">↓</button>`
    + `<button class="btn sm ghost" data-act="dup-act" data-id="${id}">Duplicar</button>`
    + `<button class="btn sm ghost" data-act="del-act" data-id="${id}">Remover</button>`
    + (canSendToBudget ? `<button class="btn sm ghost" data-act="act2exp" data-id="${id}">Lançar no orçamento</button>` : '');

  return `<li class="act" draggable="true" data-drag="${id}"><div class="t"><span class="handle" title="Arraste para reordenar">${esc(act.start)}</span><small>até ${esc(endTime(act.start, act.dur))}<br>${formatDuration(act.dur)}</small></div><div>
      <div class="row" style="justify-content:space-between"><h3>${dot(activityColor(act.cat))}${esc(act.name)}</h3>${statusPill(act.status)}</div>
      <div class="meta">${meta}</div>
      <div class="meta">${cost}</div>
      ${notes}
      <div class="row" style="margin-top:8px">${buttons}</div></div></li>`;
}

function agendaView(days) {
  const day = ui.day;
  const list = activitiesOn(day);
  const costPerPerson = activitiesCostBRL(list);
  let totalKm = 0;

  const parts = [
    ['Manh&atilde;', a => timeToMinutes(a.start) < 12 * 60],
    ['Tarde', a => timeToMinutes(a.start) >= 12 * 60 && timeToMinutes(a.start) < 18 * 60],
    ['Noite', a => timeToMinutes(a.start) >= 18 * 60],
  ];
  const items = parts.map(([label, belongs]) => {
    const activities = list.filter(belongs);
    if (!activities.length) return '';
    const cards = activities.map(act => {
      const index = list.indexOf(act);
      let hopHtml = '';
      if (index) {
        const hop = estimateHop(list[index - 1], act);
        if (hop) {
          if (!hop.long) totalKm += hop.km;
          hopHtml = hopRow(list[index - 1], act, hop);
        }
      }
      return hopHtml + activityCard(act);
    }).join('');
    return `<li class="daypart"><h3>${label}</h3><ul class="agenda" style="display:grid;gap:6px">${cards}</ul></li>`;
  }).join('');

  afterRender(bindDragAndDrop);

  const header = `<div class="row" style="justify-content:space-between;margin-bottom:10px"><div><h2 style="margin:0">${esc(formatDateLong(day))} · ${esc(dayLabel(day))}</h2><p class="small mut" style="margin:4px 0 0">${list.length} atividades · ${formatBRL(costPerPerson)} por pessoa · ~${decimalFormat.format(totalKm)} km de deslocamento (estim.)</p></div><div class="row"><button class="btn sm" data-act="recalc">Recalcular horários</button><button class="btn sm" data-act="suggest">Sugerir atividades</button><button class="btn sm pri" data-act="new-act">+ Atividade</button></div></div>`;
  const body = list.length
    ? `<p class="small mut">Clima: previs&atilde;o indispon&iacute;vel sem servi&ccedil;o meteorol&oacute;gico configurado. Hor&aacute;rios e custos s&atilde;o estimativas edit&aacute;veis.</p><ul class="agenda" id="agenda" style="display:grid;gap:12px">${items}</ul>`
    : emptyState('Dia livre. Adicione uma atividade ou peça sugestões.', '<button class="btn" data-act="suggest">Sugerir atividades</button>');

  return dayChips(days) + header + body + `<div id="sugg"></div>`;
}

/** Arrastar e soltar na agenda: solta a atividade antes da atividade-alvo. */
function bindDragAndDrop() {
  const list = $('#agenda');
  if (!list) return;
  let draggedId = null;

  list.querySelectorAll('[data-drag]').forEach(item => {
    item.addEventListener('dragstart', e => {
      draggedId = item.dataset.drag;
      item.classList.add('drag');
      e.dataTransfer.effectAllowed = 'move';
      try {
        e.dataTransfer.setData('text/plain', draggedId);
      } catch (err) { /* alguns navegadores não permitem */ }
    });
    item.addEventListener('dragend', () => item.classList.remove('drag'));
    item.addEventListener('dragover', e => {
      e.preventDefault();
      item.classList.add('over');
    });
    item.addEventListener('dragleave', () => item.classList.remove('over'));
    item.addEventListener('drop', e => {
      e.preventDefault();
      item.classList.remove('over');
      const targetId = item.dataset.drag;
      if (!draggedId || draggedId === targetId) return;
      const ids = activitiesOn(ui.day).map(a => a.id);
      ids.splice(ids.indexOf(draggedId), 1);
      ids.splice(ids.indexOf(targetId), 0, draggedId);
      reorderActivities(ids, 'Atividade movida e horários recalculados.');
    });
  });
}

/** Sugestões de lugares próximos ainda fora do roteiro (renderizadas sob demanda). */
export function showSuggestions() {
  const day = ui.day;
  const cityId = cityIdOnDate(day);
  const list = activitiesOn(day);
  const last = list[list.length - 1];
  const lodging = lodgingIn(cityId);
  const origin = last ? activityCoords(last) : (lodging ? latLon(lodging) : null);
  const alreadyUsed = new Set(trip.activities.map(a => a.place));
  const weekday = weekdayOf(day);

  const candidates = trip.places
    .filter(p => p.city === cityId && (p.type === 'atracao' || FOOD_PLACE_TYPES.includes(p.type)) && !alreadyUsed.has(p.id) && p.lat != null)
    .map(p => ({ p, km: origin ? travelKm(origin, [p.lat, p.lon]) : 0, closed: isClosedOn(p, weekday) }))
    .sort((a, b) => a.closed - b.closed || a.km - b.km)
    .slice(0, 8);

  const el = $('#sugg');
  if (!el) return;
  const rows = candidates.length
    ? table([
      { h: 'Local', f: x => `<b>${esc(x.p.name)}</b><br><span class="small mut">${esc(PLACE_TYPES[x.p.type]?.label)} · ${esc(x.p.desc || x.p.dish || '')}</span>` },
      { h: 'Distância', n: 1, f: x => formatDistance(x.km) },
      { h: 'Custo pp', n: 1, f: x => (+x.p.cost ? formatMoney(x.p.cost, x.p.cur) : 'grátis') },
      { h: 'Aviso', f: x => (x.closed ? '<b style="color:var(--alert)">fecha neste dia</b>' : (x.p.book ? 'exige reserva' : '')) },
      { h: '', f: x => `<button class="btn sm" data-act="addsug" data-id="${esc(x.p.id)}">Adicionar</button>` },
    ], candidates)
    : emptyState('Sem mais locais cadastrados nesta cidade.');

  el.innerHTML = `<div class="card sec"><h2>Sugestões perto ${last ? 'da última atividade' : 'da hospedagem'}</h2><p class="small mut">Locais cadastrados em ${esc(cityName(cityId))} que ainda não estão no roteiro, ordenados por distância (estimada). Cadastre mais lugares em Gastronomia e Passeios para ampliar as sugestões.</p>${rows}</div>`;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* =============== lista =============== */

function listView() {
  const f = ui.activityFilter;
  const list = trip.activities
    .filter(a => (!f.city || a.city === f.city) && (!f.cat || a.cat === f.cat) && (!f.status || a.status === f.status) && (!f.q || a.name.toLowerCase().includes(f.q.toLowerCase())))
    .sort(byDateTime);

  const filters = `<div class="filters"><input placeholder="Buscar…" data-f="act.q" value="${esc(f.q)}" aria-label="Buscar"><select data-f="act.city" aria-label="Cidade">${cityOptions(f.city, 'Todas as cidades', true)}</select><select data-f="act.cat" aria-label="Categoria">${option('', 'Todas as categorias', f.cat)}${ACTIVITY_CATEGORIES.map(c => option(c, c, f.cat)).join('')}</select><select data-f="act.status" aria-label="Status">${option('', 'Todos os status', f.status)}${ACTIVITY_STATUSES.map(c => option(c, c, f.status)).join('')}</select></div>`;

  return filters + table([
    { h: 'Dia', f: a => esc(formatDateLong(a.date)) },
    { h: 'Horário', f: a => `${esc(a.start)}–${esc(endTime(a.start, a.dur))}` },
    { h: 'Atividade', f: a => `<b>${esc(a.name)}</b><br><span class="small mut">${esc(activityAddress(a))}</span>` },
    { h: 'Cidade', f: a => `${dot(cityColor(a.city))}${esc(cityName(a.city))}` },
    { h: 'Categoria', f: a => esc(a.cat) },
    { h: 'Indiv.', n: 1, f: a => (+a.cost ? formatMoney(a.cost, a.cur) : '—') },
    { h: 'Casal', n: 1, f: a => (+a.cost ? formatMoney(a.cost * travelers(), a.cur) : '—') },
    { h: 'Status', f: a => `<select data-inl-act="status" data-id="${esc(a.id)}" aria-label="Status">${ACTIVITY_STATUSES.map(s => option(s, s, a.status)).join('')}</select>` },
    { h: '', f: a => `<button class="btn sm" data-act="edit-act" data-id="${esc(a.id)}">Editar</button>` },
  ], list);
}

/* =============== linha do tempo =============== */

const TIMELINE_START = 6 * 60;
const TIMELINE_END = 24 * 60;

function timelineView(days) {
  const span = TIMELINE_END - TIMELINE_START;
  const axis = `<div class="tlax"><span>06h</span><span>09h</span><span>12h</span><span>15h</span><span>18h</span><span>21h</span><span>24h</span></div>`;

  const bar = (day, a) => {
    const start = Math.max(TIMELINE_START, timeToMinutes(a.start));
    const end = Math.min(TIMELINE_END, timeToMinutes(a.start) + (+a.dur || 30));
    if (end <= TIMELINE_START) return '';
    const left = (start - TIMELINE_START) / span * 100;
    const width = Math.max(0.8, (end - start) / span * 100);
    const darkText = LIGHT_ACTIVITY_CATEGORIES.includes(a.cat) ? 'color:var(--on-light)' : '';
    return `<span data-act="goday" data-d="${day}" title="${esc(a.start + ' ' + a.name)}" style="left:${left}%;width:${width}%;background:${activityColor(a.cat)};${darkText}">${esc(a.name)}</span>`;
  };

  const rows = days.map(d => {
    const cityId = cityIdOnDate(d);
    return `<div class="small b">${dot(cityColor(cityId))}${esc(formatDateLong(d))} · ${esc(cityName(cityId))}</div><div class="tl">${activitiesOn(d).map(a => bar(d, a)).join('')}</div>`;
  }).join('');

  const legend = `<div class="legend">${ACTIVITY_CATEGORIES.map(c => `<span>${dot(ACTIVITY_COLORS[c])}${c}</span>`).join('')}</div>`;
  return axis + rows + legend;
}

/* =============== calendário =============== */

function calendarView(days) {
  const months = [...new Set(days.map(d => d.slice(0, 7)))];

  const monthCard = yearMonth => {
    const [year, month] = yearMonth.split('-').map(Number);
    const firstWeekday = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    let cells = WEEKDAYS.map(w => `<div class="h">${w}</div>`).join('') + '<div></div>'.repeat(firstWeekday);

    for (let i = 1; i <= daysInMonth; i++) {
      const d = toISODate(new Date(year, month - 1, i));
      if (!days.includes(d)) {
        cells += `<div class="d out">${i}</div>`;
        continue;
      }
      const cityId = cityIdOnDate(d);
      const color = esc(cityColor(cityId));
      cells += `<button class="d in" style="--c:${color};border-top-color:${color}" data-act="goday" data-d="${d}"><b>${i}</b> <span class="small">${esc(cityName(cityId))}</span><br><span class="small mut">${activitiesOn(d).length} ativ.</span></button>`;
    }
    return `<div class="card"><h3 style="margin-bottom:8px">${MONTHS[month - 1]} ${year}</h3><div class="cal">${cells}</div></div>`;
  };

  return `<div class="g2">${months.map(monthCard).join('')}</div>`;
}

/* =============== por cidade =============== */

function byCityView() {
  const hasOriginActivities = trip.activities.some(a => a.city === 'br');
  const groups = sortedCities().concat(hasOriginActivities ? [{ id: 'br', name: 'Brasil (origem)', arrive: '', depart: '' }] : []);

  return groups.map(c => {
    const acts = trip.activities.filter(a => a.city === c.id).sort(byDateTime);
    const cost = activitiesCostBRL(acts, { skipCancelled: false });
    const dates = [...new Set(acts.map(a => a.date))];
    const period = c.arrive ? esc(formatDateShort(c.arrive)) + '–' + esc(formatDateShort(c.depart)) + ' · ' : '';

    const daysHtml = dates.map(d => `<h3 style="margin:12px 0 4px;font-size:15px"><a href="#roteiro" data-act="goday" data-d="${d}">${esc(formatDateLong(d))}</a></h3><div class="small">${acts.filter(a => a.date === d).map(a => `<div style="padding:3px 0"><b>${esc(a.start)}</b> ${esc(a.name)} <span class="mut">· ${esc(a.cat)}</span></div>`).join('')}</div>`).join('');

    return cityCardOpen(colorOfCity(c))
      + cardHeader(c.name, `<span class="small mut">${period}${acts.length} atividades · ${formatBRL(cost)}/pessoa</span>`)
      + daysHtml + '</div>';
  }).join('');
}

/* =============== página =============== */

const VIEWS = {
  agenda: agendaView,
  lista: listView,
  timeline: timelineView,
  calendario: calendarView,
  cidade: byCityView,
};

export function itineraryPage() {
  const days = dateRange(trip.settings.start, trip.settings.end);
  if (!ui.day || !days.includes(ui.day)) ui.day = days.find(d => d >= todayISO()) || days[0];

  const body = (VIEWS[ui.itineraryView] || byCityView)(days);
  const total = activitiesCostBRL(trip.activities);
  const subtitle = `${trip.activities.length} atividades em ${days.length} dias · custo das atividades: ${formatBRL(total)} por pessoa, ${formatBRL(total * travelers())} para o casal. <span class="est">Distâncias e tempos de deslocamento são estimativas em linha reta ×1,3 — abra a rota no Google Maps para o tempo real.</span>`;
  const tabs = `<div class="tabs" role="group" aria-label="Visualização">${ITINERARY_VIEWS.map(([key, label]) => `<button aria-pressed="${ui.itineraryView === key}" data-act="rv" data-v="${key}">${label}</button>`).join('')}</div>`;

  return pageHeader('Roteiro e cronograma', subtitle, `<button class="btn pri" data-act="new-act">+ Atividade</button>`)
    + tabs
    + body;
}
