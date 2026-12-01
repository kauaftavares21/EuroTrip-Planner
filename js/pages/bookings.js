/** Página "Reservas e links": reservas confirmadas e links/códigos por categoria. */
import { esc, safeUrl, uniq } from '../lib/util.js';
import { formatDateShort, formatDateLong } from '../lib/dates.js';
import { formatBRL } from '../lib/format.js';
import { trip } from '../state/store.js';
import { forecastBRL, isCommitted } from '../model/finance.js';
import { pageHeader, statusPill, table, userLink } from '../ui/components.js';

function confirmedCard() {
  const confirmed = trip.expenses.filter(isCommitted);
  const body = confirmed.length
    ? table([
      { h: 'Item', f: e => esc(e.name) },
      { h: 'Data', f: e => esc(formatDateShort(e.date)) },
      { h: 'Valor', n: 1, f: e => formatBRL(forecastBRL(e)) },
      { h: 'Status', f: e => statusPill(e.status) },
      { h: 'Comprovante', f: e => userLink(e.url) || '<span class="mut">—</span>' },
    ], confirmed)
    : '<p class="mut">Nenhuma despesa reservada ou paga ainda. Mude o status na planilha de gastos.</p>';
  return `<div class="card"><h2>Reservas confirmadas na planilha</h2>${body}</div>`;
}

function linkItem(l) {
  const id = esc(l.id);
  const title = safeUrl(l.url)
    ? `<a class="b" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title)} ↗</a>`
    : `<b>${esc(l.title)}</b>`;
  return `<div style="padding:8px 0;border-bottom:1px solid var(--border)">`
    + `<div class="row" style="justify-content:space-between">${title}${l.status !== 'referência' ? statusPill(l.status) : ''}</div>`
    + (l.code ? `<div class="small">Código: <b>${esc(l.code)}</b> <button class="btn sm ghost" data-act="copy" data-t="${esc(l.code)}">Copiar</button></div>` : '')
    + (l.date ? `<div class="small mut">${esc(formatDateLong(l.date))}</div>` : '')
    + (l.notes ? `<div class="est">${esc(l.notes)}</div>` : '')
    + `<button class="btn sm ghost" data-act="edit-link" data-id="${id}">Editar</button> <button class="btn sm ghost" data-act="del-link" data-id="${id}">Excluir</button></div>`;
}

export function bookingsPage() {
  const categories = uniq(trip.links.map(l => l.cat));
  const cards = categories
    .map(cat => `<div class="card"><h2>${esc(cat || 'Outros')}</h2>${trip.links.filter(l => l.cat === cat).map(linkItem).join('')}</div>`)
    .join('');

  return pageHeader('Reservas e links importantes', 'Códigos de reserva, comprovantes e sites oficiais num só lugar.', `<button class="btn pri" data-act="new-link">+ Link ou reserva</button>`)
    + confirmedCard()
    + `<div class="g2 sec">${cards}</div>`;
}
