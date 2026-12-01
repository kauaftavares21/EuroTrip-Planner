/**
 * Pequenos componentes HTML reutilizados pelas páginas.
 * Todos devolvem strings; textos vindos de dados sempre passam por `esc()`.
 */
import { esc, safeUrl } from '../lib/util.js';
import { sortedCities } from '../model/trip.js';

/** <option>, marcada quando `selected` corresponde ao valor. */
export const option = (value, label, selected) =>
  `<option value="${esc(value)}"${String(selected) === String(value) ? ' selected' : ''}>${esc(label ?? value)}</option>`;

/** Opções de cidade em ordem de chegada, com "todas" e "Brasil" opcionais. */
export const cityOptions = (selected, allLabel = 'Todas as cidades', includeOrigin = false) =>
  (allLabel ? option('', allLabel, selected) : '') +
  (includeOrigin ? option('br', 'Brasil (origem)', selected) : '') +
  sortedCities().map(c => option(c.id, c.name, selected)).join('');

/** Cabeçalho da página: título, subtítulo (HTML) e botões. */
export const pageHeader = (title, subtitleHtml, buttonsHtml = '') =>
  `<div class="head"><div><h1>${esc(title)}</h1>${subtitleHtml ? `<p>${subtitleHtml}</p>` : ''}</div><div class="row">${buttonsHtml}</div></div>`;

/** Cartão de indicador (KPI). `value` e `sub` aceitam HTML. `extraClass` = 'lead' para o nível de destaque. */
export const kpi = (label, value, sub = '', extraClass = '') =>
  `<div class="card kpi${extraClass ? ' ' + extraClass : ''}"><div class="l">${label}</div><div class="v">${value}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;

/** Bolinha colorida usada em legendas e listas. */
export const dot = (color, extraStyle = '') => `<i class="dot" style="background:${esc(color)}${extraStyle}"></i>`;

/** Etiqueta de status (as cores vêm das classes .st-<status>). */
export const statusPill = status => `<span class="pill st-${esc(status)}">${esc(status)}</span>`;

/** Link externo para URL informada pelo usuário — só renderiza se for https. */
export const userLink = (url, text = 'abrir ↗') =>
  safeUrl(url) ? `<a href="${esc(safeUrl(url))}" target="_blank" rel="noopener">${esc(text)}</a>` : '';

/** Link externo para URL gerada pelo app (Google Maps etc.). */
export const externalLink = (url, text, className = '') =>
  `<a${className ? ` class="${className}"` : ''} href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;

/** Caixa de "nada aqui" com botão opcional. */
export const emptyState = (text, buttonHtml = '') =>
  `<div class="empty">${esc(text)}${buttonHtml ? '<div style="margin-top:12px">' + buttonHtml + '</div>' : ''}</div>`;

/** Cabeçalho de cartão: título à esquerda e complemento (HTML) à direita. */
export const cardHeader = (title, asideHtml) =>
  `<div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(title)}</h2>${asideHtml}</div>`;

/** Cartão de seção com a faixa colorida da cidade no topo. */
export const cityCardOpen = color => `<div class="card sec" style="border-top:8px solid ${esc(color)}">`;

/**
 * Tabela responsiva. No celular (classe "stack") cada linha vira um bloco
 * com o nome da coluna ao lado do valor.
 *
 * @param {{ h: string, n?: boolean, f: (row) => string }[]} columns
 *   h = cabeçalho, n = coluna numérica (alinhada à direita), f = conteúdo HTML da célula.
 */
export function table(columns, rows, className = 'stack', footerHtml = '') {
  const cls = c => (c.n ? 'n' : '');
  const head = columns.map(c => `<th class="${cls(c)}">${esc(c.h)}</th>`).join('');
  const body = rows.map(r => `<tr>${columns.map(c => `<td class="${cls(c)}">${c.f(r)}</td>`).join('')}</tr>`).join('');
  return `<div class="scroll"><table class="${className}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody>${footerHtml}</table></div>`;
}
