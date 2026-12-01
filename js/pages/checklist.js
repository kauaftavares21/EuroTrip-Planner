/** Página "Checklist e documentos". */
import { esc, uniq, compareBy } from '../lib/util.js';
import { todayISO, formatDateLong } from '../lib/dates.js';
import { trip } from '../state/store.js';
import { pageHeader } from '../ui/components.js';
import { progressBar } from '../ui/charts.js';

function checklistItem(item) {
  const late = !item.done && item.due && item.due < todayISO();
  const due = item.due
    ? `<br><span class="small ${late ? '' : 'mut'}" style="${late ? 'color:var(--alert);font-weight:700' : ''}">${late ? 'atrasado · ' : ''}até ${esc(formatDateLong(item.due))}</span>`
    : '';
  const notes = item.notes ? `<br><span class="est">${esc(item.notes)}</span>` : '';
  return `<div class="chk${item.done ? ' done' : ''}"><input type="checkbox" data-act="chk" data-id="${esc(item.id)}"${item.done ? ' checked' : ''} aria-label="Concluído"><span class="tx" style="flex:1">${esc(item.text)}${due}${notes}</span><button class="btn sm ghost" data-act="edit-chk" data-id="${esc(item.id)}">Editar</button></div>`;
}

export function checklistPage() {
  const items = trip.checklist;
  const categories = uniq(items.map(c => c.cat));
  const done = items.filter(c => c.done).length;

  const cards = categories.map(cat => {
    const list = items.filter(x => x.cat === cat).sort(compareBy(x => x.due));
    return `<div class="card"><h2>${esc(cat)}</h2>${list.map(checklistItem).join('')}</div>`;
  }).join('');

  return pageHeader('Checklist e documentos', `${done} de ${items.length} itens concluídos.`, `<button class="btn pri" data-act="new-chk">+ Item</button>`)
    + progressBar(items.length ? done / items.length * 100 : 0, 'var(--success)', 'height:14px;margin-bottom:16px')
    + `<div class="g2">${cards}</div>`;
}
