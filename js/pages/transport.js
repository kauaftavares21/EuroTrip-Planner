/** Página "Transportes": compara as alternativas de cada trecho. */
import { LEG_SCORE_WEIGHTS } from '../config/constants.js';
import { esc } from '../lib/util.js';
import { formatDateLong } from '../lib/dates.js';
import { formatBRL, formatMoney, formatDuration } from '../lib/format.js';
import { groupLegs, legCostBRL, legDoorToDoor, hasExpenseFrom } from '../model/trip.js';
import { pageHeader, cardHeader, statusPill, table, userLink, emptyState } from '../ui/components.js';

/**
 * Pontuação de equilíbrio (menor = melhor): custo e tempo relativos ao melhor
 * do grupo, mais um peso por conexão.
 */
function balanceScore(leg, minCost, minTime) {
  const w = LEG_SCORE_WEIGHTS;
  return w.cost * legCostBRL(leg) / (minCost || 1)
    + w.time * legDoorToDoor(leg) / (minTime || 1)
    + w.connections * (1 + (+leg.conns || 0));
}

function legGroupCard(group) {
  const legs = group.items;
  const hasAlternatives = legs.length > 1;
  const minCost = Math.min(...legs.map(legCostBRL));
  const minTime = Math.min(...legs.map(legDoorToDoor));
  const best = hasAlternatives
    ? legs.reduce((a, b) => (balanceScore(a, minCost, minTime) <= balanceScore(b, minCost, minTime) ? a : b))
    : null;

  const badges = l => (l.chosen ? ' <span class="pill st-confirmado">escolhida</span>' : '')
    + (best === l ? ' <span class="pill st-cotado">melhor equilíbrio</span>' : '')
    + (hasAlternatives && legCostBRL(l) === minCost ? ' <span class="pill">mais barata</span>' : '')
    + (hasAlternatives && legDoorToDoor(l) === minTime ? ' <span class="pill">mais rápida</span>' : '');

  const actions = l => {
    const id = esc(l.id);
    return `<div class="row">${userLink(l.url, 'consultar ↗')}`
      + `<button class="btn sm" data-act="edit-leg" data-id="${id}">Editar</button>`
      + (!l.chosen ? `<button class="btn sm ghost" data-act="choose-leg" data-id="${id}">Escolher</button>` : '')
      + (l.chosen && !hasExpenseFrom('leg:' + l.id) ? `<button class="btn sm ghost" data-act="leg2exp" data-id="${id}">Lançar no orçamento</button>` : '')
      + `<button class="btn sm ghost" data-act="del-leg" data-id="${id}">Excluir</button></div>`;
  };

  const rows = table([
    { h: 'Opção', f: l => `<b>${esc(l.mode)}</b>${badges(l)}<br><span class="small mut">${esc(l.op)}</span>` },
    { h: 'Saída', f: l => `${esc(l.time)} · ${esc(l.board)}<br><span class="small mut">→ ${esc(l.alight)}</span>` },
    { h: 'Duração', n: 1, f: l => formatDuration(l.dur) },
    { h: 'Porta a porta', n: 1, f: l => formatDuration(legDoorToDoor(l)) + `<br><span class="small mut">+${formatDuration(l.access)} acesso, ${formatDuration(l.advance)} antecedência</span>` },
    { h: 'Por pessoa', n: 1, f: l => formatMoney(l.pricePP, l.cur) },
    { h: 'Casal + taxas', n: 1, f: l => `<b>${formatBRL(legCostBRL(l))}</b>${+l.extras ? `<br><span class="small mut">inclui ${formatMoney(l.extras, l.cur)} taxas</span>` : ''}` },
    { h: 'Bagagem', f: l => esc(l.bag || '—') },
    { h: 'Conexões', n: 1, f: l => esc(l.conns || 0) },
    { h: 'Status', f: l => statusPill(l.status) },
    { h: 'Ações', f: actions },
  ], legs);

  const scoreNote = hasAlternatives ? `<p class="small mut">${legs.length} alternativas. Pontuação = 55% custo + 35% tempo porta a porta + 10% conexões.</p>` : '';
  const notes = legs.filter(l => l.notes).map(l => `<p class="est">${esc(l.mode)}: ${esc(l.notes)}</p>`).join('');

  return `<div class="card sec">`
    + cardHeader(group.key, `<span class="small mut">${esc(formatDateLong(legs[0].date))}</span>`)
    + scoreNote + rows + notes
    + `</div>`;
}

export function transportPage() {
  const groups = groupLegs();
  const subtitle = 'Compare avião, trem, ônibus e barco pelo custo completo (passagem + taxas) e pelo tempo porta a porta (viagem + acesso ao terminal + antecedência). <span class="est">Preços são estimativas de planejamento, não cotações confirmadas.</span>';
  return pageHeader('Transportes e deslocamentos', subtitle, `<button class="btn pri" data-act="new-leg">+ Trecho</button>`)
    + (groups.length ? groups.map(legGroupCard).join('') : emptyState('Nenhum trecho cadastrado.'));
}
