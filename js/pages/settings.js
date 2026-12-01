/** Página "Configurações": perfil da viagem, câmbio, cidades e backup. */
import { CURRENCIES } from '../config/constants.js';
import { esc } from '../lib/util.js';
import { formatDateLong } from '../lib/dates.js';
import { trip, session } from '../state/store.js';
import { sortedCities, cityNights, colorOfCity } from '../model/trip.js';
import { pageHeader, cardHeader, dot, table } from '../ui/components.js';

/** Campos de texto livre do perfil (lidos de volta em actions/settings.js). */
export const SETTINGS_TEXT_FIELDS = ['name', 'origin', 'airports', 'start', 'travelersNote', 'style', 'lodging', 'food', 'priorities', 'rateNote'];

/** Moedas com taxa editável (BRL é sempre 1). */
export const FOREIGN_CURRENCIES = CURRENCIES.filter(c => c !== 'BRL');

function profileForm() {
  const s = trip.settings;
  const input = (key, label, type = 'text', wide = '') => {
    const isNumber = type === 'number';
    return `<label class="f ${wide}">${label}<input name="${key}" type="${isNumber ? 'text' : type}"${isNumber ? ' inputmode="decimal"' : ''} value="${esc(s[key] ?? '')}"></label>`;
  };

  const profile = input('name', 'Nome da viagem')
    + input('origin', 'Origem')
    + input('airports', 'Aeroportos de saída')
    + input('start', 'Data de ida', 'date')
    + `<label class="f">Data de volta<input type="date" value="${esc(s.end)}" readonly><small class="small mut">A data acompanha os 15 dias do roteiro.</small></label>`
    + input('travelers', 'Viajantes', 'number')
    + input('travelersNote', 'Quem viaja')
    + input('budget', 'Orçamento total (R$)', 'number')
    + input('saved', 'Já guardado (R$)', 'number')
    + `<label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="flexible" style="width:22px;min-height:22px"${s.flexible ? ' checked' : ''}> Datas flexíveis</label>`
    + input('style', 'Estilo', 'text', 'w')
    + input('lodging', 'Preferência de hospedagem', 'text', 'w')
    + input('food', 'Preferência de alimentação', 'text', 'w')
    + input('priorities', 'Prioridades', 'text', 'w');

  const rates = FOREIGN_CURRENCIES.map(c => `<label class="f">${c}<input name="rate_${c}" inputmode="decimal" value="${esc(s.rates?.[c] ?? '')}"></label>`).join('')
    + input('rateNote', 'Nota sobre o câmbio', 'text', 'w');

  return `<form class="card" id="setForm"><h2>Perfil da viagem</h2><div class="fgrid">${profile}</div>
      <h3>Câmbio (quanto vale 1 unidade em R$)</h3><div class="fgrid">${rates}</div>
      <button class="btn pri" type="submit">Salvar configurações</button></form>`;
}

function citiesCard() {
  const rows = table([
    { h: 'Cidade', f: c => `${dot(colorOfCity(c))}<b>${esc(c.name)}</b>` },
    { h: 'País', f: c => esc(c.country) },
    { h: 'Chegada', f: c => esc(formatDateLong(c.arrive)) },
    { h: 'Saída', f: c => esc(formatDateLong(c.depart)) },
    { h: 'Noites', n: 1, f: c => cityNights(c) },
    { h: 'Coordenadas', f: c => `<span class="small">${esc(c.lat)}, ${esc(c.lon)}</span>` },
    { h: '', f: c => `<button class="btn sm" data-act="edit-city" data-id="${esc(c.id)}">Editar</button> <button class="btn sm ghost" data-act="del-city" data-id="${esc(c.id)}">Excluir</button>` },
  ], sortedCities());

  return `<div class="card sec">${cardHeader('Cidades e ordem da viagem', '<button class="btn" data-act="new-city">+ Cidade</button>')}${rows}<p class="small mut">Coordenadas: no Google Maps, clique com o botão direito no local e copie os números.</p></div>`;
}

function dataCard() {
  const explanation = session.provider === 'supabase'
    ? 'Dados sincronizados pelo Supabase e restritos aos membros cadastrados desta viagem.'
    : session.mode === 'db'
      ? 'Os dados ficam sincronizados com esta pagina e seguem as permissoes do ambiente.'
      : 'Modo local: os dados ficam so neste navegador. Exporte um backup com frequencia.';
  return `<div class="card sec"><h2>Dados e backup</h2><p class="small">${explanation}</p><div class="row">`
    + `<button class="btn" data-act="backup">Baixar backup (.json)</button>`
    + `<button class="btn" data-act="restore">Importar backup</button>`
    + `<button class="btn" data-act="csv">Exportar despesas (CSV)</button>`
    + `<button class="btn" data-act="xlsx">Exportar tudo (Excel)</button>`
    + `<button class="btn ghost" data-act="reseed">Restaurar planejamento inicial</button>`
    + (session.provider === 'supabase' ? `<button class="btn ghost" data-act="signout">Sair da conta</button>` : '')
    + `</div></div>`;
}

export function settingsPage() {
  return pageHeader('Configurações da viagem', 'Perfil, datas, orçamento, viajantes, cidades e câmbio. Tudo recalcula a partir daqui.', '')
    + profileForm()
    + citiesCard()
    + dataCard();
}
