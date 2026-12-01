/** Página "Orçamento e gastos": indicadores, cenários e planilha de despesas. */
import { EXPENSE_CATEGORIES, EXPENSE_STATUSES } from '../config/constants.js';
import { esc } from '../lib/util.js';
import { todayISO, diffDays, formatDateShort } from '../lib/dates.js';
import { formatBRL, formatMoney, decimalFormat } from '../lib/format.js';
import { trip, ui } from '../state/store.js';
import { travelers, tripDays, cityName, cityColor, cityColorByName, countryOf, cityNights } from '../model/trip.js';
import { financeSummary, sumForecastBy, forecastBRL, expenseRate, categoryTotals, budgetScenarios, cityForecastBRL } from '../model/finance.js';
import { buildAlerts, savingTips } from '../model/insights.js';
import { pageHeader, kpi, dot, option, cityOptions, table, userLink, emptyState } from '../ui/components.js';
import { bars } from '../ui/charts.js';

const AVG_DAYS_PER_MONTH = 30.4;

/** Despesas que passam pelos filtros da planilha. */
function filteredExpenses() {
  const f = ui.expenseFilter;
  const q = f.q.toLowerCase();
  const dateOf = e => e.date || e.due || '';
  return trip.expenses.filter(e =>
    (!f.q || (e.name + e.notes).toLowerCase().includes(q)) &&
    (!f.cat || e.cat === f.cat) &&
    (!f.city || (f.city === '_' ? !e.city : e.city === f.city)) &&
    (!f.country || countryOf(e.city) === f.country) &&
    (!f.status || e.status === f.status) &&
    (!f.from || dateOf(e) >= f.from) &&
    (!f.to || (e.date || e.due || '9') <= f.to));
}

function kpiGrid(summary) {
  const diff = summary.paidVsEstimated;
  const available = `<span style="color:${summary.available < 0 ? 'var(--action)' : 'inherit'}">${formatBRL(summary.available)}</span>`;
  const forecastPct = summary.budget ? Math.round(summary.forecast / summary.budget * 100) : 0;
  return `<div class="grid">`
    + kpi('Orçamento total', formatBRL(summary.budget), `<a href="#config">alterar</a>`)
    + kpi('Total previsto', formatBRL(summary.forecast), `estimado original: ${formatBRL(summary.estimated)}`)
    + kpi('Pago', formatBRL(summary.paid), `diferença real − estimado: ${diff > 0 ? '+' : ''}${formatBRL(diff)}`)
    + kpi('Pendente', formatBRL(summary.pending), 'ainda a pagar')
    + kpi('Saldo disponível', available, 'orçamento − reservado/pago')
    + kpi('% do orçamento usado', Math.round(summary.committedShare * 100) + '%', `previsto = ${forecastPct}% do orçamento`)
    + kpi('Custo médio diário', formatBRL(summary.perDay), `${tripDays()} dias · casal`)
    + kpi('Custo por pessoa', formatBRL(summary.perPerson))
    + `</div>`;
}

function alertsCard() {
  const alerts = buildAlerts().filter(a => a.page === 'orcamento' || a.page === 'transportes');
  const alertsHtml = alerts.length
    ? alerts.map(a => `<div class="alert ${a.level}">${esc(a.text)}</div>`).join('')
    : '<div class="alert ok">Tudo dentro do previsto.</div>';
  const tipsHtml = savingTips().map(t => `<li class="small" style="margin:6px 0">${esc(t)}</li>`).join('');
  return `<div class="card"><h2>Alertas financeiros</h2>${alertsHtml}<h3 style="margin-top:12px">Como economizar sem perder segurança</h3><ul>${tipsHtml}</ul></div>`;
}

function savingsCard(summary) {
  const settings = trip.settings;
  const months = Math.max(1, Math.floor(diffDays(todayISO(), settings.start) / AVG_DAYS_PER_MONTH));
  const scenarios = budgetScenarios(summary.forecast, months);
  const vsBudget = total => {
    const over = total > summary.budget;
    return `<span style="color:${over ? 'var(--action)' : 'var(--success)'}">${over ? '+' : ''}${formatBRL(total - summary.budget)}</span>`;
  };

  return `<div class="card"><h2>Planejamento de economia</h2><div class="fgrid" style="margin-top:0"><label class="f">Orçamento disponível (R$)<input inputmode="decimal" data-set="budget" value="${esc(settings.budget)}"></label><label class="f">Já guardado (R$)<input inputmode="decimal" data-set="saved" value="${esc(settings.saved || 0)}"></label></div>
      <p class="small mut">${months} ${months === 1 ? 'mês' : 'meses'} até a partida. Cenários variam hospedagem, alimentação, passeios, compras e extras (−15% / +30%).</p>
      ${table([
    { h: 'Cenário', f: r => `<b>${esc(r[0])}</b>` },
    { h: 'Total', n: 1, f: r => formatBRL(r[1]) },
    { h: 'Guardar por mês', n: 1, f: r => formatBRL(r[2]) },
    { h: 'vs. orçamento', n: 1, f: r => vsBudget(r[1]) },
  ], scenarios, '')}
      <p class="small">Meta financeira: faltam <b>${formatBRL(summary.savingsGoal)}</b> para cobrir o total previsto.</p></div>`;
}

function filtersHtml() {
  const f = ui.expenseFilter;
  const countries = [...new Set(trip.cities.map(c => c.country))];
  return `<div class="filters">
      <input placeholder="Buscar…" data-f="exp.q" value="${esc(f.q)}" aria-label="Buscar">
      <select data-f="exp.cat" aria-label="Categoria">${option('', 'Todas as categorias', f.cat)}${EXPENSE_CATEGORIES.map(c => option(c, c, f.cat)).join('')}</select>
      <select data-f="exp.country" aria-label="País">${option('', 'Todos os países', f.country)}${countries.map(c => option(c, c, f.country)).join('')}${option('Geral', 'Geral', f.country)}</select>
      <select data-f="exp.city" aria-label="Cidade">${cityOptions(f.city)}${option('_', 'Sem cidade', f.city)}</select>
      <select data-f="exp.status" aria-label="Status">${option('', 'Todos os status', f.status)}${EXPENSE_STATUSES.map(s => option(s, s, f.status)).join('')}</select>
      <input type="date" data-f="exp.from" value="${esc(f.from)}" aria-label="De">
      <input type="date" data-f="exp.to" value="${esc(f.to)}" aria-label="Até"></div>`;
}

/** Colunas da planilha (pago e status são editáveis direto na tabela). */
const EXPENSE_COLUMNS = [
  {
    h: 'Despesa',
    f: e => `<b>${esc(e.name)}</b><br><span class="small mut">${esc(e.cat)}</span>${e.notes ? `<br><span class="est">${esc(e.notes)}</span>` : ''}`,
  },
  {
    h: 'Local',
    f: e => (e.city
      ? `${dot(cityColor(e.city))}${esc(cityName(e.city))}<br><span class="small mut">${esc(countryOf(e.city))}</span>`
      : '<span class="mut">Geral</span>'),
  },
  {
    h: 'Data / venc.',
    f: e => `${esc(formatDateShort(e.date))}${e.due ? `<br><span class="small mut">vence ${esc(formatDateShort(e.due))}</span>` : ''}`,
  },
  {
    h: 'Estimado', n: 1,
    f: e => `${formatMoney(e.est, e.cur)}<br><span class="small mut">${e.base === 'pessoa' ? 'por pessoa' : 'casal'}</span>`,
  },
  {
    h: 'Pago', n: 1,
    f: e => `<input data-inl="paid" data-id="${esc(e.id)}" inputmode="decimal" value="${esc(e.paid ?? '')}" placeholder="—" style="width:90px;text-align:right" aria-label="Valor pago">`,
  },
  { h: 'Taxa', n: 1, f: e => (e.cur === 'BRL' ? '—' : `${decimalFormat.format(expenseRate(e))}`) },
  {
    h: 'Total R$', n: 1,
    f: e => `<b>${formatBRL(forecastBRL(e))}</b><br><span class="small mut">${formatBRL(forecastBRL(e) / travelers())}/pessoa</span>`,
  },
  {
    h: 'Status',
    f: e => `<select data-inl="status" data-id="${esc(e.id)}" aria-label="Status" style="min-width:120px">${EXPENSE_STATUSES.map(s => option(s, s, e.status)).join('')}</select>`,
  },
  { h: 'Pagamento', f: e => esc(e.pay) + (e.url ? '<br>' + userLink(e.url, 'link ↗') : '') },
  {
    h: 'Ações',
    f: e => `<div class="row"><button class="btn sm" data-act="edit-exp" data-id="${esc(e.id)}">Editar</button><button class="btn sm ghost" data-act="dup-exp" data-id="${esc(e.id)}">Duplicar</button><button class="btn sm ghost" data-act="del-exp" data-id="${esc(e.id)}">Excluir</button></div>`,
  },
];

function expenseSheet() {
  const list = filteredExpenses();
  const totals = financeSummary(list);
  const body = list.length
    ? table(EXPENSE_COLUMNS, list, 'stack expenses')
    : emptyState('Nenhuma despesa encontrada com esses filtros.', '<button class="btn" data-act="clear-f">Limpar filtros</button>');

  return `<div class="card sec"><h2>Planilha de despesas</h2>${filtersHtml()}
      <p class="small mut">${list.length} despesa(s) · previsto ${formatBRL(totals.forecast)} · pago ${formatBRL(totals.paid)} · pendente ${formatBRL(totals.pending)}</p>
      ${body}</div>`;
}

function breakdownCards(summary) {
  const categoryRows = EXPENSE_CATEGORIES
    .map(cat => ({ cat, ...categoryTotals(cat) }))
    .filter(r => r.count);
  const cityRows = trip.cities.map(c => {
    const total = cityForecastBRL(c.id);
    return [c.name, total, `${formatBRL(total / cityNights(c))}/dia`];
  });

  return `<div class="g2 sec"><div class="card"><h2>Custo por categoria</h2>${table([
    { h: 'Categoria', f: r => esc(r.cat) },
    { h: 'Estimado', n: 1, f: r => formatBRL(r.estimated) },
    { h: 'Previsto atual', n: 1, f: r => formatBRL(r.forecast) },
    { h: 'Pago', n: 1, f: r => formatBRL(r.paid) },
    { h: '% total', n: 1, f: r => Math.round(r.forecast / (summary.forecast || 1) * 100) + '%' },
  ], categoryRows)}</div>
      <div class="card"><h2>Custo por cidade</h2>${bars(cityRows, 0, cityColorByName)}<h3 style="margin-top:12px">Por país</h3>${bars(sumForecastBy(trip.expenses, e => countryOf(e.city)))}<p class="small mut">Despesas sem cidade (passagens internacionais, seguro etc.) ficam em "Geral".</p></div></div>`;
}

export function budgetPage() {
  const settings = trip.settings;
  const summary = financeSummary();
  const subtitle = `Valores convertidos para reais pela taxa de cada despesa (padrão: € 1 = R$ ${decimalFormat.format(settings.rates?.EUR || 0)}). <span class="est">${esc(settings.rateNote || '')}</span>`;
  const buttons = `<button class="btn" data-act="csv">Exportar CSV</button><button class="btn" data-act="xlsx">Exportar Excel</button><button class="btn pri" data-act="new-exp">+ Despesa</button>`;

  return pageHeader('Orçamento e planilha de gastos', subtitle, buttons)
    + kpiGrid(summary)
    + `<div class="g2 sec">${alertsCard()}
      ${savingsCard(summary)}</div>`
    + expenseSheet()
    + breakdownCards(summary);
}
