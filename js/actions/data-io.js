/** Importação e exportação de dados: CSV, Excel, backup JSON e planejamento inicial. */
import { SECTIONS } from '../config/constants.js';
import { clone } from '../lib/util.js';
import { endTime } from '../lib/dates.js';
import { trip, SEED } from '../state/store.js';
import { save } from '../state/persistence.js';
import { render } from '../ui/render.js';
import { toast } from '../ui/toast.js';
import { travelers, cityName, countryOf, activityAddress, legCostBRL, legDoorToDoor, byDateTime } from '../model/trip.js';
import { financeSummary, sumForecastBy, forecastBRL, expenseRate } from '../model/finance.js';

const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
const round2 = v => Math.round(v * 100) / 100;

/**
 * Salva um arquivo. Usa o recurso `downloads` do runtime quando existe
 * (necessário dentro de visualizações embutidas) e cai para <a download>.
 */
export async function downloadFile(filename, data) {
  let downloads = null;
  try {
    downloads = await window.claude?.use?.('downloads');
  } catch (e) { /* recurso indisponível */ }

  if (downloads) {
    try {
      await downloads.save({ filename, data });
      toast('Arquivo pronto.');
      return;
    } catch (e) {
      if (e && e.code === 'declined') return;
      if (e && e.code === 'rate_limited') {
        toast('Aguarde um instante e tente de novo.');
        return;
      }
      // outros erros: tenta o download comum abaixo
    }
  }

  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data]));
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('Download iniciado (se nada aconteceu, abra a página no navegador).');
  } catch (e) {
    toast('Download indisponível nesta visualização.');
  }
}

/** Linhas da planilha de despesas com cabeçalhos em português. */
function expenseRows() {
  return trip.expenses.map(e => ({
    'Despesa': e.name,
    'Categoria': e.cat,
    'País': countryOf(e.city),
    'Cidade': e.city ? cityName(e.city) : 'Geral',
    'Data prevista': e.date,
    'Vencimento': e.due,
    'Valor estimado': +e.est || 0,
    'Valor pago': e.paid ?? '',
    'Moeda': e.cur,
    'Taxa': expenseRate(e),
    'Base': e.base,
    'Total R$ (previsto)': round2(forecastBRL(e)),
    'Por pessoa R$': round2(forecastBRL(e) / travelers()),
    'Status': e.status,
    'Pagamento': e.pay,
    'Link': e.url,
    'Observações': e.notes,
  }));
}

/** CSV no padrão do Excel brasileiro: separador ";", vírgula decimal e BOM UTF-8. */
function toCSV(rows) {
  if (!rows.length) return '';
  const keys = Object.keys(rows[0]);
  const cell = value => {
    const s = typeof value === 'number' ? String(value).replace('.', ',') : String(value ?? '');
    return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const lines = [keys.join(';')].concat(rows.map(r => keys.map(k => cell(r[k])).join(';')));
  return '﻿' + lines.join('\r\n');
}

export const exportCSV = () => downloadFile('eurotrip-despesas.csv', toCSV(expenseRows()));

export const exportBackup = () => downloadFile('eurotrip-backup.json', JSON.stringify(trip, null, 1));

/** Carrega a biblioteca SheetJS sob demanda (só quando o usuário exporta). */
function loadSheetJS() {
  return new Promise((resolve, reject) => {
    if (window.XLSX) return resolve();
    const script = document.createElement('script');
    script.src = XLSX_URL;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function summaryRows() {
  const s = financeSummary();
  return [
    { Indicador: 'Orçamento', Valor: s.budget },
    { Indicador: 'Total previsto', Valor: s.forecast },
    { Indicador: 'Reservado/pago', Valor: s.committed },
    { Indicador: 'Pago', Valor: s.paid },
    { Indicador: 'Pendente', Valor: s.pending },
    { Indicador: 'Saldo disponível', Valor: s.available },
    { Indicador: 'Custo médio diário', Valor: s.perDay },
    { Indicador: 'Custo por pessoa', Valor: s.perPerson },
  ]
    .concat(sumForecastBy(trip.expenses, e => e.cat).map(([k, v]) => ({ Indicador: 'Categoria: ' + k, Valor: Math.round(v) })))
    .concat(sumForecastBy(trip.expenses, e => cityName(e.city)).map(([k, v]) => ({ Indicador: 'Cidade: ' + k, Valor: Math.round(v) })));
}

const itineraryRows = () => [...trip.activities].sort(byDateTime).map(a => ({
  Data: a.date,
  Início: a.start,
  Fim: endTime(a.start, a.dur),
  Atividade: a.name,
  Cidade: cityName(a.city),
  Categoria: a.cat,
  Endereço: activityAddress(a),
  'Custo pp': +a.cost || 0,
  Moeda: a.cur,
  Status: a.status,
  Observações: a.notes,
}));

const transportRows = () => trip.legs.map(l => ({
  Origem: l.from,
  Destino: l.to,
  Data: l.date,
  Hora: l.time,
  Modalidade: l.mode,
  Operadora: l.op,
  'Duração min': l.dur,
  'Porta a porta min': legDoorToDoor(l),
  'Preço pp': l.pricePP,
  Moeda: l.cur,
  'Casal + taxas R$': Math.round(legCostBRL(l)),
  Escolhida: l.chosen ? 'sim' : '',
  Status: l.status,
  Link: l.url,
}));

const checklistRows = () => trip.checklist.map(c => ({
  Item: c.text,
  Categoria: c.cat,
  Prazo: c.due,
  Concluído: c.done ? 'sim' : 'não',
}));

/** Planilha Excel com abas: Despesas, Resumo, Roteiro, Transportes e Checklist. */
export async function exportXLSX() {
  try {
    await loadSheetJS();
  } catch (e) {
    toast('Não foi possível carregar o gerador de Excel. Use o CSV.');
    return;
  }
  const { utils } = XLSX;
  const book = utils.book_new();
  const sheets = {
    Despesas: expenseRows(),
    Resumo: summaryRows(),
    Roteiro: itineraryRows(),
    Transportes: transportRows(),
    Checklist: checklistRows(),
  };
  for (const [name, rows] of Object.entries(sheets)) utils.book_append_sheet(book, utils.json_to_sheet(rows), name);

  const bytes = XLSX.write(book, { bookType: 'xlsx', type: 'array' });
  downloadFile('eurotrip-planner.xlsx', new Uint8Array(bytes));
}

/** Substitui todos os dados pelo planejamento inicial. */
export function loadSeed() {
  const seed = clone(SEED);
  SECTIONS.forEach(key => {
    trip[key] = seed[key];
    save(key);
  });
  render();
  toast('Planejamento inicial carregado.');
}

/** Valida e importa um arquivo de backup (pede confirmação antes). */
export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    return { error: 'Arquivo inválido.' };
  }
  if (!data || !data.settings || !Array.isArray(data.expenses)) {
    return { error: 'Este arquivo não é um backup do EuroTrip Planner.' };
  }
  return { data };
}

export function applyBackup(data) {
  SECTIONS.forEach(key => {
    if (data[key] !== undefined) {
      trip[key] = data[key];
      save(key);
    }
  });
  render();
  toast('Backup importado.');
}
