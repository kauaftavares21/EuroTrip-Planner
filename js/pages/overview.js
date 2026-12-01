/** Página "Visão geral": painel com rota, indicadores, alertas e gráficos. */
import { EXPENSE_CATEGORIES } from '../config/constants.js';
import { esc, compareBy } from '../lib/util.js';
import { todayISO, formatDateLong, formatDateShort } from '../lib/dates.js';
import { formatBRL, formatDuration } from '../lib/format.js';
import { trip } from '../state/store.js';
import {
  travelers, tripDays, sortedCities, cityName, cityColor, cityColorByName, countryOf, cityNights, tripCountries,
  isActive, byDateTime,
} from '../model/trip.js';
import { financeSummary, sumForecastBy, forecastBRL, categoryTotals, realizedBRL } from '../model/finance.js';
import { buildAlerts, planningProgress } from '../model/insights.js';
import { pageHeader, kpi, dot, statusPill, table, emptyState } from '../ui/components.js';
import { bars, donut, lineChart, progressBar } from '../ui/charts.js';
import { img, cityHero } from '../ui/photos.js';

const LIST_LIMIT = 6;

/** Rota como uma fileira de cartões-postais: origem → cidades (com foto) → volta. */
export function routeStrip() {
  const settings = trip.settings;
  const airports = ((settings.airports || '').match(/\b[A-Z]{3}\b/g) || ['origem']);
  const uniqueAirports = [...new Set(airports)].join(' · ');

  const endpoint = (label, name, info) =>
    `<div class="pc pc-end"><span class="pc-k">${esc(label)}</span><b>${esc(name)}</b><span class="pc-i">${info}</span></div>`;

  const cities = sortedCities().map((c, i) => {
    const nights = cityNights(c);
    const cityKey = c.name.replace(/\s*\(.*\)/, '');
    const destination = sortedCities().find(item => item.name.replace(/\s*\(.*\)/, '') === cityKey);
    return `<a class="pc" href="#destinos" data-city="${esc(destination?.id || c.id)}" style="--c:${esc(cityColor(c.id))}">
      <figure class="pc-ph">${img(cityHero(c.name), 'm', c.name)}</figure>
      <div class="pc-b"><span class="pc-k">${String(i + 1).padStart(2, '0')} · ${esc(c.country || '')}</span><b>${esc(c.name)}</b>
      <span class="pc-i">${esc(formatDateShort(c.arrive))} – ${esc(formatDateShort(c.depart))} · ${nights} ${nights === 1 ? 'noite' : 'noites'}</span></div></a>`;
  }).join('');

  const dayTrips = [...new Set(trip.places.filter(p => p.dayTripCity).map(p => p.dayTripCity))];
  return `<div class="postcards" role="list" aria-label="Rota da viagem">
      ${endpoint('Saída', settings.origin || 'Origem', `${esc(formatDateShort(settings.start))} · ${esc(uniqueAirports)}`)}
      ${cities}
      ${endpoint('Volta', 'Brasil', esc(formatDateShort(settings.end)))}
    </div>`
    + (dayTrips.length ? `<p class="small mut route-note">Bate-voltas sem hospedagem extra: ${esc(dayTrips.join(' · '))}.</p>` : '');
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
    + kpi('Saldo disponível', formatBRL(summary.available), 'orçamento − comprometido')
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

  return `<div class="card"><h2>Alertas e pendências</h2>${alertsHtml}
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

  return `<div class="card sec"><div class="row" style="justify-content:space-between;align-items:baseline"><h2>Primeiros passos do roteiro</h2><a class="small" href="#roteiro">ver roteiro completo →</a></div>${upcoming.length ? `<ul class="agenda" style="display:grid;gap:8px">${list}</ul>` : emptyState('Nenhuma atividade futura.')}</div>`;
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
  const settings = trip.settings;
  const summary = financeSummary();
  const cities = sortedCities();
  const countries = tripCountries(cities);

  const subtitle = `${esc(formatDateLong(settings.start))} a ${esc(formatDateLong(settings.end))} · ${travelers()} viajantes${settings.flexible ? ' · datas flexíveis' : ''}`;
  const buttons = `<button class="btn" data-act="new-exp">+ Despesa</button><button class="btn pri" data-act="new-act">+ Atividade</button>`;

  return pageHeader(settings.name || 'Minha viagem', subtitle, buttons)
    + routeStrip()
    + kpiGrid(summary, cities, countries)
    + `<div class="g2 sec">${alertsCard()}
      ${progressCard()}</div>`
    + upcomingActivitiesCard()
    + spendingCards()
    + `<div class="g2 sec">${estimatedVsPaidCard()}
      ${evolutionCard()}</div>`;
}
