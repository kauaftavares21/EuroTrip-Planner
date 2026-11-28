/**
 * Cálculos financeiros das despesas. Todos os valores retornados estão em reais.
 *
 * Vocabulário:
 * - **estimado**: valor original estimado (`est`), ajustado por pessoa/câmbio.
 * - **pago**: valor efetivamente pago (`paid`), quando informado.
 * - **previsto**: melhor estimativa atual — o pago, se já reservado/pago; senão o estimado.
 * - **comprometido**: soma do previsto do que já está reservado ou pago.
 */
import { COMMITTED_STATUSES, BUDGET_SCENARIOS, VARIABLE_EXPENSE_CATEGORIES } from '../config/constants.js';
import { trip } from '../state/store.js';
import { parseNumber } from '../lib/util.js';
import { travelers, tripDays, isActive } from './trip.js';

/** Taxa de câmbio da despesa: a própria, ou a padrão da moeda. */
export const expenseRate = e => parseNumber(e.rate) || trip.settings.rates?.[e.cur] || 1;

/** Valores "por pessoa" são multiplicados pelo número de viajantes. */
const multiplier = e => (e.base === 'pessoa' ? travelers() : 1);

export const estimatedBRL = e => (+e.est || 0) * multiplier(e) * expenseRate(e);

export function paidBRL(e) {
  if (e.paid === null || e.paid === '' || e.paid === undefined) return null;
  return +e.paid * multiplier(e) * expenseRate(e);
}

/** Previsto: o valor pago se já reservado/pago e informado; senão o estimado. */
export function forecastBRL(e) {
  const paid = paidBRL(e);
  return COMMITTED_STATUSES.includes(e.status) && paid != null ? paid : estimatedBRL(e);
}

/** Valor realizado de uma despesa paga (o pago, ou o estimado se não informado). */
export const realizedBRL = e => paidBRL(e) ?? estimatedBRL(e);

export const isCommitted = e => COMMITTED_STATUSES.includes(e.status);

/** Resumo financeiro de uma lista de despesas (padrão: todas). */
export function financeSummary(list = trip.expenses) {
  let estimated = 0;
  let forecast = 0;
  let committed = 0;
  let paid = 0;
  let pending = 0;
  let paidVsEstimated = 0;

  for (const e of list) {
    if (!isActive(e)) continue;
    const est = estimatedBRL(e);
    const pd = paidBRL(e);
    const fc = forecastBRL(e);

    estimated += est;
    forecast += fc;
    if (e.status === 'pago') {
      paid += pd ?? est;
      if (pd != null) paidVsEstimated += pd - est;
    }
    if (isCommitted(e)) committed += fc;
    if (e.status !== 'pago') pending += Math.max(0, fc - (pd || 0));
  }

  const budget = +trip.settings.budget || 0;
  return {
    estimated,
    forecast,
    committed,
    paid,
    pending,
    paidVsEstimated,
    budget,
    /** Orçamento − comprometido. */
    available: budget - committed,
    /** Previsto que ainda não foi reservado. */
    stillToBook: Math.max(0, forecast - committed),
    /** Quanto falta guardar para cobrir o previsto. */
    savingsGoal: Math.max(0, forecast - (+trip.settings.saved || 0)),
    /** Fração do orçamento já comprometida. */
    committedShare: budget ? committed / budget : 0,
    perDay: forecast / tripDays(),
    perPerson: forecast / travelers(),
  };
}

/** Soma o previsto das despesas ativas agrupado por `keyFn`, do maior para o menor. */
export function sumForecastBy(list, keyFn) {
  const totals = new Map();
  list.filter(isActive).forEach(e => {
    const key = keyFn(e);
    totals.set(key, (totals.get(key) || 0) + forecastBRL(e));
  });
  return [...totals].sort((a, b) => b[1] - a[1]);
}

/** Previsto total das despesas ativas de uma cidade. */
export const cityForecastBRL = cityId =>
  trip.expenses.filter(e => isActive(e) && e.city === cityId).reduce((sum, e) => sum + forecastBRL(e), 0);

/** Totais por categoria (estimado, previsto e pago) das despesas ativas. */
export function categoryTotals(category) {
  const list = trip.expenses.filter(e => e.cat === category && isActive(e));
  return {
    count: list.length,
    estimated: list.reduce((s, e) => s + estimatedBRL(e), 0),
    forecast: list.reduce((s, e) => s + forecastBRL(e), 0),
    paid: list.filter(e => e.status === 'pago').reduce((s, e) => s + realizedBRL(e), 0),
  };
}

/**
 * Cenários de orçamento: varia só as categorias variáveis.
 * Retorna [nome, total, quanto guardar por mês].
 */
export function budgetScenarios(forecastTotal, monthsLeft) {
  const variable = trip.expenses
    .filter(e => isActive(e) && VARIABLE_EXPENSE_CATEGORIES.includes(e.cat))
    .reduce((s, e) => s + forecastBRL(e), 0);
  const fixed = forecastTotal - variable;
  const saved = +trip.settings.saved || 0;
  return Object.entries(BUDGET_SCENARIOS).map(([name, factor]) => {
    const total = fixed + variable * factor;
    return [name, total, Math.max(0, total - saved) / monthsLeft];
  });
}
