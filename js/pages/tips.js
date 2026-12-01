/** Página "Guia de dicas": dicas agrupadas por país. */
import { esc, uniq } from '../lib/util.js';
import { trip } from '../state/store.js';
import { pageHeader } from '../ui/components.js';

function tipItem(t) {
  const id = esc(t.id);
  return `<div style="padding:8px 0;border-bottom:1px solid var(--border)"><span class="pill">${esc(t.cat)}</span><p style="margin:6px 0">${esc(t.text)}</p><button class="btn sm ghost" data-act="edit-tip" data-id="${id}">Editar</button> <button class="btn sm ghost" data-act="del-tip" data-id="${id}">Excluir</button></div>`;
}

export function tipsPage() {
  const countries = uniq(trip.tips.map(t => t.country));
  const cards = countries
    .map(country => `<div class="card"><h2>${esc(country)}</h2>${trip.tips.filter(t => t.country === country).map(tipItem).join('')}</div>`)
    .join('');

  return pageHeader('Guia de dicas', 'Entrada na Europa, dinheiro, segurança, comida e costumes. Edite e acrescente as suas.', `<button class="btn pri" data-act="new-tip">+ Dica</button>`)
    + `<div class="g2">${cards}</div><p class="est sec">Regras de entrada mudam: confirme no site oficial da União Europeia e do Itamaraty antes de viajar.</p>`;
}
