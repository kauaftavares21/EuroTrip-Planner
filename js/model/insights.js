/** Alertas, dicas de economia e progresso do planejamento, derivados dos dados. */
import { WEEKDAYS, COMMITTED_STATUSES } from '../config/constants.js';
import { trip } from '../state/store.js';
import { diffDays, todayISO, weekdayOf, formatDateLong, timeToMinutes } from '../lib/dates.js';
import { formatBRL } from '../lib/format.js';
import { estimatedBRL, paidBRL, forecastBRL, financeSummary, sumForecastBy, cityForecastBRL, isCommitted } from './finance.js';
import { isActive, cityNights, findPlace, groupLegs, legCostBRL, isClosedOn, estimateHop } from './trip.js';

/** Quanto acima do estimado (proporção) um pagamento precisa estar para gerar alerta. */
const OVERPAID_TOLERANCE = 1.02;
/** Avisar sobre vencimentos nos próximos N dias. */
const DUE_SOON_DAYS = 21;
/** Cidade com custo diário X vezes acima da média gera alerta. */
const EXPENSIVE_CITY_FACTOR = 1.3;
/** Opção de transporte escolhida X vezes mais cara que a mais barata gera alerta. */
const EXPENSIVE_LEG_FACTOR = 1.4;

/**
 * Lista de alertas. Cada alerta: { level: 'bad'|'warn', text, page }
 * (`page` é a rota onde o usuário resolve o problema).
 */
export function buildAlerts() {
  const alerts = [];
  const push = (level, text, page) => alerts.push({ level, text, page });
  const summary = financeSummary();

  // Orçamento estourado
  if (summary.budget && summary.forecast > summary.budget) {
    push('bad', `Total previsto (${formatBRL(summary.forecast)}) ultrapassa o orçamento em ${formatBRL(summary.forecast - summary.budget)}.`, 'orcamento');
  }

  // Pagamentos acima do estimado
  trip.expenses.forEach(e => {
    const paid = paidBRL(e);
    if (isActive(e) && paid != null && paid > estimatedBRL(e) * OVERPAID_TOLERANCE) {
      push('warn', `"${e.name}" saiu ${formatBRL(paid - estimatedBRL(e))} acima do estimado.`, 'orcamento');
    }
  });

  // Vencimentos atrasados ou próximos
  const today = todayISO();
  trip.expenses.forEach(e => {
    if (!isActive(e) || e.status === 'pago' || !e.due) return;
    const daysLeft = diffDays(today, e.due);
    if (daysLeft < 0) push('bad', `Vencido há ${-daysLeft} dia(s): "${e.name}".`, 'orcamento');
    else if (daysLeft <= DUE_SOON_DAYS) push('warn', `Vence em ${daysLeft} dia(s): "${e.name}" (${formatBRL(forecastBRL(e))}).`, 'orcamento');
  });

  // Cidades muito acima da média de custo diário
  const cityDaily = trip.cities.filter(city => cityNights(city) > 0).map(city => ({ city, perDay: cityForecastBRL(city.id) / cityNights(city) }));
  const average = cityDaily.reduce((s, x) => s + x.perDay, 0) / (cityDaily.length || 1);
  cityDaily.forEach(({ city, perDay }) => {
    if (average && perDay > average * EXPENSIVE_CITY_FACTOR) {
      const pct = Math.round((perDay / average - 1) * 100);
      push('warn', `${city.name} custa ${formatBRL(perDay)}/dia, ${pct}% acima da média das cidades (${formatBRL(average)}/dia).`, 'orcamento');
    }
  });

  // Transporte escolhido bem mais caro que a alternativa mais barata
  groupLegs().forEach(group => {
    const chosen = group.items.find(l => l.chosen);
    if (!chosen || group.items.length < 2) return;
    const cheapestCost = Math.min(...group.items.map(legCostBRL));
    if (legCostBRL(chosen) > cheapestCost * EXPENSIVE_LEG_FACTOR) {
      const cheapest = group.items.find(l => legCostBRL(l) === cheapestCost);
      push('warn', `${group.key}: a opção escolhida (${chosen.mode}) custa ${formatBRL(legCostBRL(chosen) - cheapestCost)} a mais que ${cheapest.mode}.`, 'transportes');
    }
  });

  // Atividade marcada num dia em que o lugar fecha
  trip.activities.forEach(a => {
    const place = findPlace(a.place);
    const weekday = weekdayOf(a.date);
    if (place && isClosedOn(place, weekday) && a.status !== 'cancelado') {
      push('bad', `${place.name} costuma fechar às ${WEEKDAYS[weekday]}s — está no roteiro em ${formatDateLong(a.date)}.`, 'roteiro');
    }
  });

  // Schedule overlaps, insufficient transfer gaps, and long packed days.
  const byDate = new Map();
  trip.activities.filter(a => a.status !== 'cancelado' && a.date).forEach(a => {
    if (!byDate.has(a.date)) byDate.set(a.date, []);
    byDate.get(a.date).push(a);
  });
  byDate.forEach((items, date) => {
    items.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
    const activeMinutes = items
      .filter(item => ['Atração', 'Museu', 'Passeio', 'Experiência', 'Compras'].includes(item.cat))
      .reduce((sum, item) => sum + (+item.dur || 0), 0);
    if (activeMinutes > 9 * 60) push('warn', `${formatDateLong(date)} tem mais de 9 horas de passeios planejados; considere deixar pausas.`, 'roteiro');
    items.forEach((item, index) => {
      const next = items[index + 1];
      if (!next) return;
      const free = timeToMinutes(next.start) - (timeToMinutes(item.start) + (+item.dur || 0));
      if (free < 0) {
        push('bad', `Atividades sobrepostas em ${formatDateLong(date)}: "${item.name}" e "${next.name}".`, 'roteiro');
        return;
      }
      if (item.cat === 'Transporte' || next.cat === 'Transporte') return;
      const hop = estimateHop(item, next);
      if (hop && !hop.long && hop.min > free) {
        push('warn', `Pouco tempo para o deslocamento entre "${item.name}" e "${next.name}" em ${formatDateLong(date)}.`, 'roteiro');
      }
    });
  });

  trip.activities.forEach(a => {
    const place = findPlace(a.place);
    if (place?.book && !['confirmado', 'realizado', 'cancelado'].includes(a.status)) {
      push('warn', `Confirme a reserva ou o ingresso de "${a.name}".`, 'roteiro');
    }
  });

  return alerts;
}

/** Dicas de economia escolhidas conforme o peso de cada categoria no total. */
export function savingTips() {
  const byCategory = new Map(sumForecastBy(trip.expenses, e => e.cat));
  const total = financeSummary().forecast || 1;
  const share = cat => (byCategory.get(cat) || 0) / total;
  const tips = [];

  if (share('Hospedagem') > 0.25) tips.push('Hospedagem pesa mais de 25% do total: compare apartamentos com cozinha, bairros vizinhos bem servidos de metrô e tarifas não reembolsáveis só depois das datas fechadas.');
  if (share('Alimentação') > 0.18) tips.push('No almoço, o menú del día (Espanha) e a formule déjeuner (Paris) e pizza al taglio (Itália) custam metade de um jantar. Café da manhã de padaria/supermercado economiza ~€10 por dia para o casal.');
  if (share('Passagens aéreas internacionais') > 0.3) tips.push('Passagens são o maior item: compare saída por GRU e BSB, multidestino × ida e volta pela mesma cidade, e voos de terça/quarta.');
  if ((byCategory.get('Taxas de bagagem') || 0) > 0) tips.push('Voando low-cost, viajar só com mala de cabine para os dois evita taxas em cada trecho.');
  tips.push('Puerta del Sol, Plaza Mayor, Sacré-Cœur e praças históricas de Roma são opções gratuitas para equilibrar dias com ingressos pagos. Confira regras de acesso antes da visita.');
  return tips;
}

/**
 * Progresso do planejamento: várias frentes [rótulo, feitos, total] e a média (0–1)
 * das que têm itens.
 */
export function planningProgress() {
  const parts = [];
  const isBooked = item => COMMITTED_STATUSES.includes(item.status);

  const checklist = trip.checklist;
  parts.push(['Checklist', checklist.filter(c => c.done).length, checklist.length]);

  const citiesWithLodging = trip.cities.filter(c =>
    trip.places.some(p => p.type === 'hospedagem' && p.city === c.id && isBooked(p)) ||
    trip.expenses.some(e => e.cat === 'Hospedagem' && e.city === c.id && isBooked(e)));
  parts.push(['Hospedagens reservadas', citiesWithLodging.length, trip.cities.length]);

  const chosenLegs = trip.legs.filter(l => l.chosen);
  parts.push(['Transportes reservados', chosenLegs.filter(isBooked).length, chosenLegs.length]);

  const needBooking = trip.activities.filter(a => findPlace(a.place)?.book);
  parts.push(['Ingressos com reserva', needBooking.filter(a => a.status === 'confirmado' || a.status === 'realizado').length, needBooking.length]);

  const activeExpenses = trip.expenses.filter(isActive);
  parts.push(['Despesas comprometidas', activeExpenses.filter(isCommitted).length, activeExpenses.length]);

  const measurable = parts.filter(p => p[2] > 0);
  const pct = measurable.length ? measurable.reduce((s, p) => s + p[1] / p[2], 0) / measurable.length : 0;
  return { parts, pct };
}
