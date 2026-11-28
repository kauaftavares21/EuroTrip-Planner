/**
 * Delegação de eventos: um listener por tipo no documento trata todos os
 * elementos gerados pelas páginas, identificados por atributos data-*:
 *
 *   data-act="nome"       clique → ACTIONS[nome]
 *   data-f="grupo.campo"  filtro (texto com debounce; select/data imediato)
 *   data-inl="campo"      edição direta de despesa na planilha (paid/status)
 *   data-inl-act="status" edição direta do status da atividade
 *   data-set="campo"      campo numérico das configurações (orçamento, guardado)
 *   data-mapf="tipo"      liga/desliga tipo de lugar no mapa
 *   data-act-change="mapday"  dia cuja rota aparece no mapa da cidade
 */
import { parseNumber } from './lib/util.js';
import { trip, ui, FILTER_GROUPS } from './state/store.js';
import { mutate, findItem } from './state/mutations.js';
import { render } from './ui/render.js';
import { toast } from './ui/toast.js';
import { confirmDialog } from './ui/forms.js';
import { ACTIONS, saveSettingsForm } from './actions/index.js';
import { parseBackup, applyBackup } from './actions/data-io.js';

const TEXT_FILTER_DEBOUNCE_MS = 250;
let textFilterTimer = 0;

function setFilter(el) {
  const [group, field] = el.dataset.f.split('.');
  FILTER_GROUPS[group][field] = el.value;
}

/** Re-renderiza e devolve o foco (e o cursor) ao campo de busca. */
function renderKeepingFocus(el) {
  const cursor = el.selectionStart;
  render();
  const input = document.querySelector(`[data-f="${el.dataset.f}"]`);
  if (!input) return;
  input.focus();
  try {
    input.setSelectionRange(cursor, cursor);
  } catch (e) { /* tipo de input sem seleção */ }
}

function onClick(ev) {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  // Caixas de seleção só disparam ação se forem do checklist; selects usam "change".
  if (el.tagName === 'INPUT' && el.type === 'checkbox' && el.dataset.act !== 'chk') return;
  if (el.tagName === 'SELECT') return;

  const action = ACTIONS[el.dataset.act];
  if (!action) return;
  if (el.tagName !== 'INPUT') ev.preventDefault();
  action(el, ev);
}

function onInput(ev) {
  const el = ev.target;
  if (!el.dataset.f || el.tagName !== 'INPUT' || el.type === 'date') return;
  setFilter(el);
  clearTimeout(textFilterTimer);
  textFilterTimer = setTimeout(() => renderKeepingFocus(el), TEXT_FILTER_DEBOUNCE_MS);
}

/** Edição direta na planilha: informar o valor pago marca a despesa como paga. */
function updateExpenseInline(el) {
  const expense = findItem('expenses', el.dataset.id);
  const field = el.dataset.inl;
  const value = field === 'paid' ? parseNumber(el.value) : el.value;
  mutate('expenses', () => {
    expense[field] = value;
    if (field === 'paid' && value != null && expense.status !== 'pago' && expense.status !== 'reservado') expense.status = 'pago';
  }, 'Despesa atualizada.');
}

function importBackupFile(input) {
  input.files[0].text().then(text => {
    const { data, error } = parseBackup(text);
    if (error) {
      toast(error);
      return;
    }
    confirmDialog('Importar este backup e substituir os dados atuais?', 'Importar', () => applyBackup(data));
  });
  input.value = '';
}

function onChange(ev) {
  const el = ev.target;
  const d = el.dataset;

  if (d.f && (el.tagName === 'SELECT' || el.type === 'date')) {
    setFilter(el);
    render();
  } else if (d.inl) {
    updateExpenseInline(el);
  } else if (d.inlAct) {
    const activity = findItem('activities', d.id);
    mutate('activities', () => { activity.status = el.value; });
  } else if (d.set) {
    mutate('settings', () => { trip.settings[d.set] = parseNumber(el.value) || 0; });
  } else if (d.mapf) {
    ui.mapFilter[d.mapf] = el.checked;
    render();
  } else if (d.actChange === 'mapday') {
    ui.mapDay = el.value;
    render();
  } else if (el.id === 'fileIn' && el.files[0]) {
    importBackupFile(el);
  }
}

function onSubmit(ev) {
  if (ev.target.id !== 'setForm') return;
  ev.preventDefault();
  saveSettingsForm(ev.target);
}

export function bindEvents() {
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('submit', onSubmit);
}
