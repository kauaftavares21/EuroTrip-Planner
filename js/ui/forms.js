/** Diálogos: formulário de edição genérico e confirmação. */
import { WEEKDAYS } from '../config/constants.js';
import { $, esc, clone, uid, parseNumber } from '../lib/util.js';
import { trip } from '../state/store.js';
import { mutate } from '../state/mutations.js';
import { sortedCities } from '../model/trip.js';
import { option } from './components.js';
import { FORM_SCHEMAS, NEW_ITEM } from './schemas.js';

/* ---------------- campos ---------------- */

function selectHtml(id, name, optionsHtml) {
  return `<select id="${id}" name="${name}">${optionsHtml}</select>`;
}

function cityOptionsFor(type, value) {
  return option('', type === 'city' ? 'Geral (sem cidade)' : '—', value)
    + (type === 'cityb' ? option('br', 'Brasil (origem)', value) : '')
    + sortedCities().map(c => option(c.id, c.name, value)).join('');
}

function placeOptions(value) {
  const groups = sortedCities().concat([{ id: 'br', name: 'Brasil' }]).map(c => {
    const places = trip.places.filter(p => p.city === c.id);
    return places.length ? `<optgroup label="${esc(c.name)}">${places.map(p => option(p.id, p.name, value)).join('')}</optgroup>` : '';
  });
  return option('', 'Nenhum', value) + groups.join('');
}

/** HTML de um campo do formulário conforme o tipo (ver schemas.js). */
function fieldHtml({ key, label, type, required, options }, value) {
  const id = 'f_' + key;
  const req = required ? ' required' : '';

  if (type === 'check') {
    return `<label class="f" style="display:flex;align-items:center;gap:8px"><input type="checkbox" name="${key}" style="width:22px;min-height:22px"${value ? ' checked' : ''}> ${esc(label)}</label>`;
  }
  if (type === 'days') {
    const boxes = WEEKDAYS.map((day, i) =>
      `<label class="row small" style="gap:4px"><input type="checkbox" name="${key}" value="${i}" style="width:20px;min-height:20px"${(value || []).includes(i) ? ' checked' : ''}>${day}</label>`).join('');
    return `<fieldset class="f w" style="border:0;padding:0;margin:0"><legend class="b small">${esc(label)}</legend><div class="row">${boxes}</div></fieldset>`;
  }

  let input;
  if (type === 'select') {
    input = selectHtml(id, key, options.map(o => (Array.isArray(o) ? option(o[0], o[1], value) : option(o, o || '—', value))).join(''));
  } else if (type === 'city' || type === 'cityb') {
    input = selectHtml(id, key, cityOptionsFor(type, value));
  } else if (type === 'place') {
    input = selectHtml(id, key, placeOptions(value));
  } else if (type === 'textarea') {
    input = `<textarea id="${id}" name="${key}"${req}>${esc(value)}</textarea>`;
  } else {
    const isNumber = type === 'number';
    input = `<input id="${id}" name="${key}" type="${isNumber ? 'text' : type}"${isNumber ? ' inputmode="decimal"' : ''} value="${esc(value ?? '')}"${req}>`;
  }
  return `<label class="f${type === 'textarea' ? ' w' : ''}" for="${id}">${esc(label)}${input}</label>`;
}

/** Lê os valores do formulário para dentro de `item`, convertendo por tipo. */
function readForm(schema, formData, item) {
  for (const { key, type } of schema) {
    if (type === 'check') item[key] = formData.has(key);
    else if (type === 'days') item[key] = formData.getAll(key).map(Number);
    else if (type === 'number') item[key] = parseNumber(formData.get(key));
    else item[key] = formData.get(key) ?? '';
  }
}

/* ---------------- diálogos ---------------- */

/**
 * Abre o formulário de uma seção.
 * @param {string} section  chave de FORM_SCHEMAS
 * @param {object|null} item  item existente (é clonado) ou null para um novo
 * @param {(item, isNew: boolean) => void} onSave
 * @param {string} [title]
 */
export function openForm(section, item, onSave, title) {
  const schema = FORM_SCHEMAS[section];
  const isNew = !item;
  const draft = item ? clone(item) : NEW_ITEM[section]();
  const dialog = $('#dlg');

  dialog.innerHTML = `<form method="dialog" id="frm">`
    + `<div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(title || (isNew ? 'Adicionar' : 'Editar'))}</h2><button type="button" class="btn sm ghost" id="xClose">Fechar</button></div>`
    + `<div class="fgrid">${schema.map(f => fieldHtml(f, draft[f.key])).join('')}</div>`
    + `<div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" id="xCancel">Cancelar</button><button class="btn pri" type="submit">Salvar</button></div>`
    + `</form>`;

  const close = () => dialog.close();
  $('#xClose').onclick = close;
  $('#xCancel').onclick = close;
  $('#frm').onsubmit = ev => {
    ev.preventDefault();
    readForm(schema, new FormData(ev.target), draft);
    if (!draft.id) draft.id = uid(section[0]);
    close();
    onSave(draft, isNew);
  };
  dialog.showModal();
}

/** Abre o formulário para criar (id vazio) ou editar um item e salva na seção. */
export function editItem(section, id, title) {
  const list = trip[section];
  const existing = id ? list.find(x => x.id === id) : null;
  openForm(section, existing, (item, isNew) => mutate(section, () => {
    if (isNew) list.push(item);
    else list[list.indexOf(existing)] = item;
  }, isNew ? 'Adicionado.' : 'Alterações salvas.'), title);
}

/** Pede confirmação; chama `onConfirm` se o usuário aceitar. */
export function confirmDialog(text, okLabel, onConfirm) {
  const dialog = $('#dlg');
  dialog.innerHTML = `<form method="dialog"><h2>${esc(text)}</h2><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn ghost" value="n">Cancelar</button><button class="btn pri" value="y" id="askOk">${esc(okLabel)}</button></div></form>`;
  dialog.onclose = () => {
    dialog.onclose = null;
    if (dialog.returnValue === 'y') onConfirm();
  };
  dialog.returnValue = '';
  dialog.showModal();
}
