/** Página "Visão geral": painel com rota, indicadores, alertas e gráficos. */
import { EXPENSE_CATEGORIES } from '../config/constants.js';
import { esc, compareBy } from '../lib/util.js';
import { todayISO, diffDays, formatDateLong, formatDateShort, formatDayMonth } from '../lib/dates.js';
import { formatBRL, formatDuration } from '../lib/format.js';
import { trip } from '../state/store.js';
import {
  travelers, tripDays, sortedCities, cityName, cityColor, cityColorByName, countryOf, cityNights, tripCountries,
  isActive, byDateTime,
} from '../model/trip.js';
import { financeSummary, sumForecastBy, forecastBRL, categoryTotals, realizedBRL } from '../model/finance.js';
import { buildAlerts, planningProgress } from '../model/insights.js';
import { kpi, dot, statusPill, table, emptyState } from '../ui/components.js';
import { bars, donut, lineChart, progressBar } from '../ui/charts.js';
import { img, cityHero } from '../ui/photos.js';
import { afterRender } from '../ui/render.js';

const LIST_LIMIT = 6;

/* Ícones de traço (24×24) para o conector entre cartões, por modalidade. */
const MODE_ICONS = {
  'avião': '<path d="M21 15.5 13.5 11V5.5a1.5 1.5 0 0 0-3 0V11L3 15.5V17l7.5-2.2V19l-2 1.5V22l3.5-1 3.5 1v-1.5l-2-1.5v-4.2L21 17z"/>',
  trem: '<rect x="6" y="3.5" width="12" height="13" rx="3"/><path d="M6 10h12M9 20l1-3.5M15 20l-1-3.5"/>',
  'ônibus': '<rect x="5" y="3.5" width="14" height="14" rx="2"/><path d="M5 11h14M8 20v-2.5M16 20v-2.5"/>',
  carro: '<path d="M4 16v-4l2-5h12l2 5v4zM4 16v2M20 16v2M4 12h16"/>',
  barco: '<path d="M3 18c2 1.5 4 1.5 6 0 2 1.5 4 1.5 6 0 2 1.5 4 1.5 6 0M5 15l1-5h12l1 5M12 4v6"/>',
};
const ARROW_ICON = '<path d="M4 12h15M14 7l5 5-5 5"/>';
const modeIcon = mode => `<svg viewBox="0 0 24 24" aria-hidden="true">${MODE_ICONS[mode] || ARROW_ICON}</svg>`;

/** Nome sem complemento entre parênteses, para comparar "Madrid (retorno)" com "Madrid". */
const baseName = name => String(name || '').replace(/\s*\(.*\)/, '').trim().toLowerCase();

/** Trecho de `from` para `to`: o escolhido, senão a primeira opção cadastrada. */
function legBetween(from, to) {
  const options = trip.legs.filter(l => baseName(l.from) === baseName(from) && baseName(l.to) === baseName(to));
  return options.find(l => l.chosen) || options[0] || null;
}

/** Conector entre dois cartões; vazio (só o espaço) quando não há trecho cadastrado. */
function routeLink(from, to) {
  const leg = legBetween(from, to);
  if (!leg) return '<span class="pc-link" aria-hidden="true"></span>';
  const label = `${leg.mode}${leg.chosen ? '' : ' (não escolhido)'}`;
  return `<span class="pc-link${leg.chosen ? '' : ' tentative'}" role="img" aria-label="${esc(`${from} → ${to}: ${label}`)}" title="${esc(label)}">${modeIcon(leg.mode)}</span>`;
}

const PLANE = modeIcon('avião');

/** "Espanha, França e Itália" */
const listPT = items => (items.length > 1 ? `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}` : items[0] || '');

/** Contagem regressiva até o embarque: número grande + legenda. */
function countdown(start) {
  if (!start) return '';
  const left = diffDays(todayISO(), start);
  if (left < 0) return '<div class="cd"><b>Em viagem</b></div>';
  if (left === 0) return '<div class="cd"><b>Hoje</b><span>é o embarque</span></div>';
  return `<div class="cd"><b>${left}</b><span>${left === 1 ? 'dia' : 'dias'} para embarcar</span></div>`;
}

/**
 * Cabeçalho da viagem: título com os países (das cidades com hospedagem), período,
 * dias e viajantes; contagem regressiva e botões à direita no desktop.
 */
function tripHeader(cities) {
  const s = trip.settings;
  const countries = [...new Set(cities.map(c => c.country).filter(Boolean))];
  const title = listPT(countries) || s.name || 'Minha viagem';
  const facts = [
    `${formatDayMonth(s.start)} – ${formatDayMonth(s.end)}`,
    `${tripDays()} dias`,
    `${travelers()} viajantes`,
    ...(s.flexible ? ['datas flexíveis'] : []),
  ];
  return `<header class="head trip-head">
      <div class="th-title"><h1>${esc(title)}</h1><p>${esc(facts.join(' · '))}</p></div>
      ${countdown(s.start)}
      <div class="row th-actions"><button class="btn" data-act="new-exp">+ Despesa</button><button class="btn pri" data-act="new-act">+ Atividade</button></div>
    </header>`;
}

/** Rota como uma fileira de cartões-postais: saída → cidades (com foto, largura pelas noites) → volta. */
export function routeStrip() {
  const settings = trip.settings;
  const airports = ((settings.airports || '').match(/\b[A-Z]{3}\b/g) || ['origem']);
  const uniqueAirports = [...new Set(airports)].join(' · ');
  const origin = settings.origin || 'Origem';
  const cities = sortedCities();

  const endpoint = (label, name, info) =>
    `<div class="pc pc-end">${PLANE}<span class="pc-k">${esc(label)}</span><b>${esc(name)}</b><span class="pc-i">${info}</span></div>`;

  const cityCard = c => {
    const nights = cityNights(c);
    const destination = cities.find(item => baseName(item.name) === baseName(c.name));
    return `<a class="pc" href="#destinos" data-city="${esc(destination?.id || c.id)}" style="--c:${esc(cityColor(c.id))};--n:${nights}">
      <figure class="pc-ph">${img(cityHero(c.name), 'm', c.name)}</figure>
      <div class="pc-b"><b>${esc(c.name)}</b><span class="pc-k">${esc(c.country || '')}</span>
      <span class="pc-i"><span class="nw">${esc(formatDateShort(c.arrive))} – ${esc(formatDateShort(c.depart))}</span> · <span class="nw">${nights} ${nights === 1 ? 'noite' : 'noites'}</span></span></div></a>`;
  };

  // origem → cidade 1 → … → cidade n → origem, com um conector entre cada par
  const stops = [origin, ...cities.map(c => c.name), origin];
  const cards = cities.map((c, i) => routeLink(stops[i], stops[i + 1]) + cityCard(c)).join('')
    + routeLink(stops[cities.length], stops[cities.length + 1]);

  afterRender(watchRouteScroll);

  const dayTrips = [...new Set(trip.places.filter(p => p.dayTripCity).map(p => p.dayTripCity))];
  return `<div class="route-wrap"><div class="postcards" id="routeStrip" tabindex="0" aria-label="Rota da viagem (role para ver mais)">
      ${endpoint('Saída', origin, `${esc(formatDateShort(settings.start))} · ${esc(uniqueAirports)}`)}
      ${cards}
      ${endpoint('Volta', 'Brasil', esc(formatDateShort(settings.end)))}
    </div></div>`
    + (dayTrips.length ? `<p class="small mut route-note">Bate-voltas sem hospedagem extra: ${esc(dayTrips.join(' · '))}.</p>` : '');
}

/** Esconde o degradê da borda direita quando a faixa chega ao fim (ou cabe inteira). */
function watchRouteScroll() {
  const strip = document.getElementById('routeStrip');
  if (!strip) return;
  const update = () => strip.parentElement.classList.toggle('at-end', strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4);
  strip.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(strip);
  update();
}

/** Pontos acumulados (previsto e pago) pela data de cada despesa. */
function cumulativeSeries() {
  const dateOf = e => e.date || e.due;
  const dated = trip.expenses.filter(e => isActive(e) && dateOf(e)).sort((a, b) => dateOf(a).localeCompare(dateOf(b)));
  let forecast = 0;
  let paid = 0;
  const forecastPts = [];
  const paidPts = [];
  dated.forEach(e => {
    forecast += forecastBRL(e);
    forecastPts.push([dateOf(e), forecast]);
    if (e.status === 'pago') {
      paid += realizedBRL(e);
      paidPts.push([dateOf(e), paid]);
    }
  });
  return { forecastPts, paidPts };
}

function kpiGrid(summary, cities, countries) {
  const pct = summary.committedShare;
  const committedBar = progressBar(Math.min(100, pct * 100), pct > 1 ? 'var(--action)' : 'var(--text)', 'margin-top:8px');
  const diff = summary.paidVsEstimated;

  const destinations = new Set([
    ...cities.map(c => c.name.replace(' (retorno)', '')),
    ...trip.places.filter(p => p.dayTripCity).map(p => p.dayTripCity),
  ]);
  const nights = cities.reduce((sum, city) => sum + cityNights(city), 0);
  const attractions = trip.activities.filter(a => ['Atração', 'Museu', 'Passeio', 'Experiência'].includes(a.cat)).length;
  const selectedLegs = trip.legs.filter(l => l.chosen).length;

  // Dinheiro em destaque; números da viagem numa linha de "ficha técnica".
  const facts = [
    [`${countries.length}`, countries.length === 1 ? 'país' : 'países', esc(countries.join(', '))],
    [`${destinations.size}`, 'cidades', ''],
    [`${tripDays()}`, 'dias', `${nights} noites`],
    [`${attractions}`, 'passeios', 'inclui opcionais'],
    [`${selectedLegs}`, 'trechos', 'de transporte escolhidos'],
  ].map(([v, l, s]) => `<div class="fact"><b>${v}</b><span>${l}</span>${s ? `<small>${s}</small>` : ''}</div>`).join('');

  return `<div class="facts sec">${facts}</div>`
    + `<div class="grid money">`
    + kpi('Orçamento total', formatBRL(summary.budget), `previsto: ${formatBRL(summary.forecast)}`)
    + kpi('Reservado ou pago', formatBRL(summary.committed), `${Math.round(pct * 100)}% do orçamento${committedBar}`)
    + kpi('Gastos realizados', formatBRL(summary.paid), diff ? `${diff > 0 ? '+' : ''}${formatBRL(diff)} vs. estimado` : 'pagos até agora')
    + kpi('Saldo disponível', formatBRL(summary.available), 'orçamento − comprometido', 'lead')
    + kpi('Falta reservar', formatBRL(summary.stillToBook), 'previsto ainda não reservado')
    + kpi('Por pessoa', formatBRL(summary.perPerson), `${formatBRL(summary.perDay)} por dia (casal)`)
    + `</div>`;
}

function alertsCard() {
  const alerts = buildAlerts();
  const pendingChecklist = trip.checklist.filter(c => !c.done).sort(compareBy(c => c.due)).slice(0, LIST_LIMIT);

  const alertsHtml = alerts.length
    ? alerts.slice(0, LIST_LIMIT).map(a => `<div class="alert ${a.level}"><a href="#${a.page}">${esc(a.text)}</a></div>`).join('')
      + (alerts.length > LIST_LIMIT ? `<p class="small mut">+${alerts.length - LIST_LIMIT} alertas em Orçamento e Roteiro.</p>` : '')
    : '<div class="alert ok">Nenhum alerta no momento.</div>';

  const checklistHtml = pendingChecklist.length
    ? pendingChecklist.map(c => `<div class="chk"><input type="checkbox" data-act="chk" data-id="${esc(c.id)}" aria-label="Concluir"><span class="tx">${esc(c.text)}<br><span class="small mut">${esc(c.cat)}${c.due ? ' · até ' + esc(formatDateShort(c.due)) : ''}</span></span></div>`).join('')
    : '<p class="mut">Tudo concluído.</p>';

  // Nível 1 (destaque): o que pede ação agora.
  return `<div class="card lead"><h2>Alertas e pendências</h2>${alertsHtml}
      <h3 style="margin-top:18px">Checklist</h3>${checklistHtml}</div>`;
}

function progressCard() {
  const progress = planningProgress();
  const upcomingPayments = trip.expenses
    .filter(e => isActive(e) && e.status !== 'pago')
    .sort(compareBy(e => e.due || e.date))
    .slice(0, LIST_LIMIT);

  const rows = progress.parts
    .map(([label, done, total]) => `<div class="brow"><span>${esc(label)}</span>${progressBar(total ? done / total * 100 : 0, 'var(--text)')}<span class="n">${done}/${total}</span></div>`)
    .join('');

  const paymentsHtml = upcomingPayments.length
    ? table([
      { h: 'Despesa', f: e => esc(e.name) },
      { h: 'Prazo', f: e => esc(formatDateShort(e.due || e.date)) },
      { h: 'Valor', n: 1, f: e => formatBRL(forecastBRL(e)) },
      { h: 'Status', f: e => statusPill(e.status) },
    ], upcomingPayments)
    : '<p class="mut">Nada pendente.</p>';

  return `<div class="card"><h2>Planejamento ${Math.round(progress.pct * 100)}% concluído</h2>${progressBar(progress.pct * 100, 'var(--success)', 'height:10px;margin-bottom:10px')}${rows}
      <h3 style="margin-top:18px">Próximas reservas e pagamentos</h3>${paymentsHtml}</div>`;
}

function upcomingActivitiesCard() {
  const today = todayISO();
  const upcoming = trip.activities
    .filter(a => a.status !== 'cancelado' && a.status !== 'realizado')
    .sort(byDateTime)
    .filter(a => a.date >= today)
    .slice(0, LIST_LIMIT);

  const list = upcoming.map(a => `<li class="act"><div class="t">${esc(a.start)}<small>${esc(formatDateLong(a.date))}</small></div><div><h3>${esc(a.name)}</h3><div class="meta">${dot(cityColor(a.city))}${esc(cityName(a.city))} · ${esc(a.cat)} · ${formatDuration(a.dur)}</div></div></li>`).join('');

  return `<div class="card sec"><div class="row" style="justify-content:space-between;align-items:baseline"><h2>Primeiros passos do roteiro</h2><a class="small" href="#roteiro">ver roteiro completo →</a></div>${upcoming.length ? `<ul class="agenda">${list}</ul>` : emptyState('Nenhuma atividade futura.')}</div>`;
}

function spendingCards() {
  const byCategory = sumForecastBy(trip.expenses, e => e.cat);
  const byCity = sumForecastBy(trip.expenses, e => (e.city ? cityName(e.city) : 'Geral (sem cidade)'));
  const byCountry = sumForecastBy(trip.expenses, e => (e.city ? countryOf(e.city) : 'Geral'));

  return `<div class="g2 sec"><div class="card"><h2>Orçamento por categoria</h2>${byCategory.length ? donut(byCategory) : emptyState('Sem despesas cadastradas.')}</div>
      <div class="card"><h2>Gastos por cidade e país</h2>${bars(byCity, 0, cityColorByName)}<h3 style="margin-top:18px">Por país</h3>${bars(byCountry)}</div></div>`;
}

function estimatedVsPaidCard() {
  const rows = EXPENSE_CATEGORIES
    .map(cat => {
      const t = categoryTotals(cat);
      return [cat, t.estimated, t.paid];
    })
    .filter(r => r[1] || r[2]);
  const max = Math.max(...rows.map(r => Math.max(r[1], r[2])));

  const html = rows.map(([cat, estimated, paid]) => `<div class="brow"><span title="${esc(cat)}">${esc(cat)}</span><div>${progressBar(estimated / max * 100, 'var(--text-muted)', 'height:8px')}${progressBar(paid / max * 100, 'var(--text)', 'height:8px;margin-top:3px')}</div><span class="n">${formatBRL(paid)} / ${formatBRL(estimated)}</span></div>`).join('');

  return `<div class="card"><h2>Previsto × real por categoria</h2><p class="small mut">Barra clara: estimado · barra escura: pago</p>${html}</div>`;
}

function evolutionCard() {
  const { forecastPts, paidPts } = cumulativeSeries();
  lineChart('evo', [{ c: 'var(--text)', pts: forecastPts }, { c: 'var(--success)', pts: paidPts }]);
  return `<div class="card"><h2>Evolução acumulada das despesas</h2><p class="small mut">${dot('var(--text)')}previsto ${dot('var(--success)', ';margin-left:10px')}pago — pela data de cada despesa</p><div class="fig" style="min-height:240px;background:none;border:0"><svg id="evo"></svg></div></div>`;
}

export function overviewPage() {
  const summary = financeSummary();
  const cities = sortedCities();
  const countries = tripCountries(cities);

  return tripHeader(cities)
    + routeStrip()
    + kpiGrid(summary, cities, countries)
    + `<div class="g2 sec">${alertsCard()}
      ${progressCard()}</div>`
    + upcomingActivitiesCard()
    + spendingCards()
    + `<div class="g2 sec">${estimatedVsPaidCard()}
      ${evolutionCard()}</div>`;
}
