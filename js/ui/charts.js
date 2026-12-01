/** Gráficos simples em HTML/SVG: barras horizontais, rosca e linhas. */
import { CHART_PALETTE } from '../config/constants.js';
import { esc } from '../lib/util.js';
import { parseDate, toISODate, formatDateShort } from '../lib/dates.js';
import { formatBRL } from '../lib/format.js';
import { dot } from './components.js';
import { afterRender } from './render.js';

/**
 * Barras horizontais.
 * @param {[label, value, extraHtml?][]} rows
 * @param {number} [max] valor de 100% (padrão: o maior da lista)
 * @param {(label, index) => string} [colorFn]
 */
export function bars(rows, max, colorFn) {
  const top = max || Math.max(1, ...rows.map(r => r[1]));
  return rows.map(([label, value, extra], i) => {
    const width = Math.max(1, value / top * 100);
    const color = colorFn ? colorFn(label, i) : 'var(--text)';
    return `<div class="brow"><span title="${esc(label)}">${esc(label)}</span>`
      + `<div class="bar"><span style="width:${width}%;background:${color}"></span></div>`
      + `<span class="n">${formatBRL(value)}${extra ? ' <span class="mut small">' + extra + '</span>' : ''}</span></div>`;
  }).join('');
}

/** Barra de progresso simples. `pct` de 0 a 100. */
export const progressBar = (pct, color, style = '') =>
  `<div class="bar"${style ? ` style="${style}"` : ''}><span style="width:${pct}%;background:${color}"></span></div>`;

const DONUT_MAX_SLICES = 6;

/** Gráfico de rosca com legenda. Fatias além da 6ª são somadas em "Outras". */
export function donut(rows) {
  const slices = rows.slice(0, DONUT_MAX_SLICES);
  const rest = rows.slice(DONUT_MAX_SLICES).reduce((s, r) => s + r[1], 0);
  if (rest > 0) slices.push(['Outras', rest]);

  const total = slices.reduce((s, r) => s + r[1], 0) || 1;
  const OUTER = 70;
  const INNER = 44;
  const point = (angle, radius) => `${80 + radius * Math.cos(angle)},${80 + radius * Math.sin(angle)}`;

  let angle = -Math.PI / 2;
  const arcs = slices.map(([label, value], i) => {
    const next = angle + value / total * Math.PI * 2;
    const large = next - angle > Math.PI ? 1 : 0;
    // Uma fatia de 100% não pode ser desenhada como arco: usa um anel completo.
    const d = value / total > 0.9999
      ? 'M80,10 A70,70 0 1 1 79.99,10 L79.99,36 A44,44 0 1 0 80,36Z'
      : `M${point(angle, OUTER)} A${OUTER},${OUTER} 0 ${large} 1 ${point(next, OUTER)} L${point(next, INNER)} A${INNER},${INNER} 0 ${large} 0 ${point(angle, INNER)}Z`;
    angle = next;
    return `<path d="${d}" style="fill:${CHART_PALETTE[i]}"><title>${esc(label)}: ${formatBRL(value)}</title></path>`;
  }).join('');

  const legend = slices
    .map(([label, value], i) => `<div><span>${dot(CHART_PALETTE[i])}${esc(label)}</span><b class="n">${Math.round(value / total * 100)}%</b></div>`)
    .join('');

  return `<div class="donut"><svg viewBox="0 0 160 160" role="img" aria-label="Distribuição por categoria">${arcs}`
    + `<text x="80" y="76" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">total</text>`
    + `<text x="80" y="94" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor">${esc(formatBRL(total).replace('R$ ', 'R$'))}</text>`
    + `</svg><div class="lg">${legend}</div></div>`;
}

/**
 * Gráfico de linhas desenhado no <svg id=svgId> depois do render, e redesenhado
 * quando o tamanho muda.
 * @param {string} svgId
 * @param {{ c: string, pts: [isoDate, value][] }[]} series  c = cor
 */
export function lineChart(svgId, series) {
  afterRender(() => {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    const draw = () => drawLineChart(svg, series);
    draw();
    new ResizeObserver(draw).observe(svg);
  });
}

function drawLineChart(svg, series) {
  const W = svg.clientWidth;
  const H = svg.clientHeight;
  if (!W) return;
  const narrow = W < 520;
  const pad = { l: narrow ? 8 : 64, r: 12, t: 12, b: 26 };

  const points = series.flatMap(s => s.pts);
  if (!points.length) {
    svg.innerHTML = '';
    return;
  }

  const times = points.map(p => +parseDate(p[0]));
  const x0 = Math.min(...times);
  const x1 = Math.max(...times) || x0 + 1;
  const yMax = Math.max(1, ...points.map(p => p[1]));
  const X = date => pad.l + (W - pad.l - pad.r) * ((+parseDate(date) - x0) / ((x1 - x0) || 1));
  const Y = value => H - pad.b - (H - pad.t - pad.b) * value / yMax;
  const axisText = (x, y, text, anchor = '') =>
    `<text x="${x}" y="${y}"${anchor ? ` text-anchor="${anchor}"` : ''} font-size="12" fill="currentColor" opacity=".7">${esc(text)}</text>`;

  let out = '';
  // Linhas de grade em 0%, 50% e 100% (com valor à esquerda em telas largas)
  [0, 0.5, 1].forEach(f => {
    const y = Y(yMax * f);
    out += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".12"/>`;
    if (!narrow) out += axisText(pad.l - 6, y + 4, formatBRL(yMax * f), 'end');
  });
  // Datas inicial e final
  out += axisText(pad.l, H - 6, formatDateShort(toISODate(new Date(x0))));
  out += axisText(W - pad.r, H - 6, formatDateShort(toISODate(new Date(x1))), 'end');

  series.forEach(s => {
    if (!s.pts.length) return;
    out += `<polyline fill="none" style="stroke:${s.c}" stroke-width="3" stroke-linejoin="round" points="${s.pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`;
    const last = s.pts[s.pts.length - 1];
    out += `<circle cx="${X(last[0])}" cy="${Y(last[1])}" r="4" style="fill:${s.c}"/>`;
  });
  svg.innerHTML = out;
}
