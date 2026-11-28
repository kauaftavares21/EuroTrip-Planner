/** Utilidades genéricas, sem dependência do domínio da viagem. */

export const $ = selector => document.querySelector(selector);

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapa texto para inserção segura em HTML. */
export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => HTML_ESCAPES[c]);

/** Só aceita URLs https; qualquer outra coisa vira string vazia. */
export const safeUrl = url => (/^https:\/\//i.test(String(url || '')) ? String(url) : '');

export const clone = obj => JSON.parse(JSON.stringify(obj));

/** Gera um id curto e único com o prefixo informado. */
export const uid = prefix => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/**
 * Converte texto digitado em número, aceitando formato brasileiro
 * ("1.234,56", "R$ 10", "€ 5,5"). Retorna null para vazio ou inválido.
 */
export function parseNumber(value) {
  if (value === '' || value == null) return null;
  let s = String(value).trim().replace(/[R$€\s]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

/** Comparador de strings com valor padrão para itens sem data (vão para o fim). */
export const compareBy = (getKey, fallback = '9') => (a, b) => (getKey(a) || fallback).localeCompare(getKey(b) || fallback);

/** Remove duplicados preservando a ordem de aparição. */
export const uniq = list => [...new Set(list)];
