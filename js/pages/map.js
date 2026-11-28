/**
 * Página "Mapa da viagem" (d3 + topojson, carregados via <script> no index.html).
 *
 * - Visão geral: países visitados, cidades e trechos escolhidos.
 * - Mapa de cidade: lugares cadastrados e, opcionalmente, a rota de um dia.
 */
import { PLACE_TYPES, OVERVIEW_MAP_PLACE_TYPES, COUNTRY_NAMES_EN, WEEKDAYS, COMMITTED_STATUSES } from '../config/constants.js';
import { $, esc, safeUrl } from '../lib/util.js';
import { formatDateLong, formatDateShort } from '../lib/dates.js';
import { formatBRL, formatMoney, formatDistance, formatDuration, intFormat } from '../lib/format.js';
import { haversineKm, travelKm, mapsSearchUrl, mapsDirectionsUrl, latLon } from '../lib/geo.js';
import { trip, ui } from '../state/store.js';
import {
  travelers, sortedCities, findCity, cityName, cityColor, cityNights, lodgingIn, activitiesOn, activityCoords,
  activityAddress, legCostBRL, legDoorToDoor, legEndpoints, chosenLegs,
} from '../model/trip.js';
import { cityForecastBRL } from '../model/finance.js';
import { pageHeader, dot, option, table, userLink, externalLink } from '../ui/components.js';
import { afterRender, currentRoute, render } from '../ui/render.js';

/* ---------------- geometria dos países ---------------- */

/** null = carregando; false = indisponível; senão, FeatureCollection dos países. */
let countries = null;

/** Baixa a geometria dos países uma vez e re-renderiza se o mapa estiver aberto. */
export function loadCountryShapes() {
  const done = () => { if (currentRoute() === 'mapa') render(); };
  fetch('data/europe.json')
    .then(r => r.json())
    .then(topology => {
      countries = window.topojson ? topojson.feature(topology, topology.objects.c) : false;
      done();
    })
    .catch(() => {
      countries = false;
      done();
    });
}

/* ---------------- página ---------------- */

/** Tabela dos trechos (usada no mapa geral). */
export function legsTable(legs) {
  return table([
    { h: 'Trecho', f: l => `<b>${esc(l.from)} → ${esc(l.to)}</b><br><span class="small mut">${esc(formatDateLong(l.date))} ${esc(l.time)}</span>` },
    { h: 'Modalidade', f: l => `${esc(l.mode)}<br><span class="small mut">${esc(l.op)}</span>` },
    {
      h: 'Distância', n: 1,
      f: l => {
        const [a, b] = legEndpoints(l);
        return a && b ? intFormat.format(haversineKm(latLon(a), latLon(b))) + ' km<br><span class="est">linha reta</span>' : '—';
      },
    },
    { h: 'Tempo', n: 1, f: l => `${formatDuration(l.dur)}<br><span class="small mut">porta a porta ${formatDuration(legDoorToDoor(l))}</span>` },
    { h: 'Casal', n: 1, f: l => formatBRL(legCostBRL(l)) + '<br><span class="est">estimativa</span>' },
    { h: 'Conexões', n: 1, f: l => esc(l.conns || 0) },
    { h: 'Instruções', f: l => `${esc(l.board)} → ${esc(l.alight)}${l.bag ? `<br><span class="small mut">${esc(l.bag)}</span>` : ''}` },
    {
      h: 'Links',
      f: l => {
        const [a, b] = legEndpoints(l);
        return (a && b ? externalLink(mapsDirectionsUrl(latLon(a), latLon(b), 'transit'), 'rota ↗') + '<br>' : '') + userLink(l.url, 'comprar ↗');
      },
    },
  ], legs);
}

export function mapPage() {
  const mode = ui.map;
  const isCity = mode !== 'geral';
  const types = isCity ? Object.keys(PLACE_TYPES) : OVERVIEW_MAP_PLACE_TYPES;
  // Filtro padrão: tudo ligado na cidade; no geral, atrações desligadas.
  types.forEach(t => {
    if (ui.mapFilter[t] === undefined) ui.mapFilter[t] = isCity || t !== 'atracao';
  });
  afterRender(drawMap);

  const cityDays = isCity ? [...new Set(trip.activities.filter(a => a.city === mode).map(a => a.date))].sort() : [];
  const subtitle = isCity
    ? `${esc(cityName(mode))}: hospedagem, comida, atrações e transporte. Clique num marcador para ver detalhes.`
    : 'Países, cidades, ordem e deslocamentos. Arraste e use a roda do mouse ou pinça para aproximar.';

  const tabs = [['geral', 'Visão geral']].concat(sortedCities().map(c => [c.id, c.name]))
    .map(([key, label]) => `<button aria-pressed="${mode === key}" data-act="mapmode" data-v="${esc(key)}">${esc(label)}</button>`)
    .join('');

  const filters = types
    .map(t => `<label><input type="checkbox" data-mapf="${t}"${ui.mapFilter[t] ? ' checked' : ''}>${dot(PLACE_TYPES[t].color)}${PLACE_TYPES[t].label}</label>`)
    .join('');
  const extra = isCity
    ? `<label>Rota do dia <select data-act-change="mapday" style="min-height:36px;width:auto">${option('', 'nenhuma', ui.mapDay)}${cityDays.map(d => option(d, formatDateLong(d), ui.mapDay)).join('')}</select></label>`
    : `<span class="small mut">Linha cheia: trem · tracejada: avião · pontilhada: ônibus/barco</span>`;

  return pageHeader('Mapa da viagem', subtitle, '')
    + `<div class="tabs">${tabs}</div>`
    + `<div class="legend">${filters}${extra}</div>`
    + `<div class="mapwrap"><div class="fig" id="map" style="min-height:520px"></div><div class="card panel" id="mpanel"><p class="mut">Clique num marcador para ver nome, endereço, preço, distância e links.</p></div></div>`
    + (isCity ? '' : `<div class="card sec"><h2>Trechos da viagem</h2>${legsTable(chosenLegs())}</div>`);
}

/* ---------------- desenho ---------------- */

function isDarkTheme() {
  const theme = document.documentElement.dataset.theme;
  return (matchMedia('(prefers-color-scheme: dark)').matches && theme !== 'light') || theme === 'dark';
}

const SYMBOLS = () => ({
  square: d3.symbolSquare, circle: d3.symbolCircle, diamond: d3.symbolDiamond, triangle: d3.symbolTriangle, star: d3.symbolStar,
});
const symbolPath = (type, size = 120) => d3.symbol().type(SYMBOLS()[PLACE_TYPES[type]?.shape || 'circle']).size(size)();

/** Projeção da visão geral: cônica centrada na Europa, enquadrando as cidades. */
function overviewProjection(W, H) {
  let pts = trip.cities.filter(c => c.lat != null).map(c => [c.lon, c.lat]);
  if (!pts.length) pts = [[-5, 40], [15, 45]];
  const proj = d3.geoConicConformal().parallels([36, 50]).rotate([-6, 0])
    .fitExtent([[W * 0.14, H * 0.16], [W * 0.86, H * 0.84]], { type: 'MultiPoint', coordinates: pts });
  if (proj.scale() > 4000) proj.scale(4000);
  return proj;
}

/** Projeção da cidade: Mercator enquadrando os lugares (sem aeroportos). */
function cityProjection(cityId, W, H) {
  let pts = trip.places.filter(p => p.city === cityId && p.lat != null && p.type !== 'aeroporto').map(p => [p.lon, p.lat])
    .concat(trip.activities.filter(a => a.city === cityId && !a.place && a.lat != null).map(a => [a.lon, a.lat]));
  const city = findCity(cityId);
  if (!pts.length && city) pts = [[city.lon - 0.02, city.lat - 0.02], [city.lon + 0.02, city.lat + 0.02]];
  return d3.geoMercator().fitExtent([[40, 40], [W - 40, H - 40]], { type: 'MultiPoint', coordinates: pts });
}

function drawMap() {
  const box = $('#map');
  if (!box) return;
  if (!window.d3) {
    box.innerHTML = '<div class="empty" style="margin:20px">Biblioteca de mapas indisponível nesta visualização.</div>';
    return;
  }

  const W = box.clientWidth;
  const H = box.clientHeight;
  const isCity = ui.map !== 'geral';
  const dark = isDarkTheme();
  const colors = {
    land: dark ? '#1b2230' : '#ffffff',
    border: dark ? '#3a4456' : '#c9ced8',
    visited: dark ? '#2a3b5a' : '#fff4d6',
    halo: dark ? '#0e1116' : '#fff',
    ink: dark ? '#eef0f3' : '#111',
  };

  const svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} ${H}`);
  const g = svg.append('g');
  const proj = isCity ? cityProjection(ui.map, W, H) : overviewProjection(W, H);
  const path = d3.geoPath(proj);

  // Países
  if (countries) {
    const visited = new Set(trip.cities.map(c => COUNTRY_NAMES_EN[c.country] || c.country));
    g.append('g').selectAll('path').data(countries.features).join('path')
      .attr('d', path)
      .attr('fill', d => (!isCity && visited.has(d.properties.name) ? colors.visited : colors.land))
      .attr('stroke', colors.border)
      .attr('stroke-width', isCity ? 0 : 1)
      .attr('vector-effect', 'non-scaling-stroke')
      .attr('opacity', isCity ? 0.55 : 1);
  }

  // Grade fina de referência no mapa da cidade
  if (isCity) {
    const sw = proj.invert([0, H]);
    const ne = proj.invert([W, 0]);
    const grid = d3.geoGraticule().extent([[sw[0] - 0.01, sw[1] - 0.01], [ne[0] + 0.01, ne[1] + 0.01]]).step([0.01, 0.01]);
    g.append('path').datum(grid()).attr('d', path).attr('fill', 'none').attr('stroke', colors.border)
      .attr('stroke-width', 0.5).attr('vector-effect', 'non-scaling-stroke').attr('opacity', 0.6);
  }

  const marks = g.append('g');
  const routes = g.insert('g', () => marks.node());
  const floatingLabels = [];

  /** Marcador: grupo posicionado em (x,y) que não escala com o zoom. */
  const addMark = (x, y, html, onClick, onTop) => {
    const m = marks.append('g').attr('class', 'mk').attr('data-x', x).attr('data-y', y)
      .attr('transform', `translate(${x},${y})`).style('cursor', 'pointer').html(html);
    if (onClick) m.on('click', ev => { ev.stopPropagation(); onClick(); });
    if (onTop) m.raise();
    return m;
  };

  if (!isCity) drawLegs(routes, path, proj, W, H, colors, floatingLabels);
  else if (ui.mapDay) drawDayRoute(routes, proj, addMark);

  // Lugares
  const visiblePlaces = trip.places.filter(p =>
    p.lat != null && ui.mapFilter[p.type] && (isCity ? p.city === ui.map : true) && (isCity || p.city !== 'br'));
  visiblePlaces.forEach(p => {
    const xy = proj([p.lon, p.lat]);
    if (!xy || xy[0] < -50 || xy[0] > W + 50 || xy[1] < -50 || xy[1] > H + 50) return;
    const confirmed = COMMITTED_STATUSES.includes(p.status);
    const faded = p.type === 'hospedagem' && !confirmed ? 'fill-opacity=".55"' : '';
    const shape = `<path d="${symbolPath(p.type, isCity ? 170 : 90)}" fill="${PLACE_TYPES[p.type].color}" stroke="#fff" stroke-width="1.5" ${faded}/>`;
    const name = p.name.length > 30 ? p.name.slice(0, 28) + '…' : p.name;
    const label = isCity ? `<text x="9" y="4" font-size="12" font-weight="600" paint-order="stroke" stroke="${colors.halo}" stroke-width="3" fill="currentColor">${esc(name)}</text>` : '';
    addMark(xy[0], xy[1], shape + label, () => showPlacePanel(p));
  });

  // Cidades (só na visão geral)
  if (!isCity) {
    sortedCities().forEach(c => {
      const xy = proj([c.lon, c.lat]);
      addMark(xy[0], xy[1],
        `<circle r="12" fill="${colors.halo}" stroke="${esc(c.color)}" stroke-width="6"/>`
        + `<text x="18" y="-4" font-size="16" font-weight="800" paint-order="stroke" stroke="${colors.halo}" stroke-width="4" fill="currentColor">${esc(c.name)}</text>`
        + `<text x="18" y="13" font-size="12" paint-order="stroke" stroke="${colors.halo}" stroke-width="3" fill="currentColor" opacity=".8">${esc(formatDateShort(c.arrive))}–${esc(formatDateShort(c.depart))}</text>`,
        () => showCityPanel(c), true);
    });
  }

  floatingLabels.forEach(([x, y, text]) =>
    addMark(x, y, `<text font-size="13" font-weight="700" paint-order="stroke" stroke="${colors.halo}" stroke-width="3" fill="currentColor">${esc(text)}</text>`));

  if (isCity) drawScaleBar(svg, proj, W, H);

  // Zoom: o mapa escala, os marcadores mantêm o tamanho.
  const zoom = d3.zoom().scaleExtent([1, isCity ? 12 : 60]).on('zoom', e => {
    g.attr('transform', e.transform);
    marks.selectAll('.mk').attr('transform', function () {
      return `translate(${this.dataset.x},${this.dataset.y}) scale(${1 / e.transform.k})`;
    });
  });
  svg.call(zoom);
}

/** Linhas dos trechos escolhidos. Trechos de/para fora do mapa (Brasil) viram setas para a borda. */
function drawLegs(layer, path, proj, W, H, colors, floatingLabels) {
  chosenLegs().forEach(leg => {
    const [a, b] = legEndpoints(leg);
    const dash = leg.mode === 'avião' ? '10 7' : (leg.mode === 'ônibus' || leg.mode === 'barco') ? '2 6' : null;
    const color = a ? a.color : (b ? b.color : '#111');

    if (a && b) {
      layer.append('path').datum({ type: 'LineString', coordinates: [[a.lon, a.lat], [b.lon, b.lat]] })
        .attr('d', path).attr('fill', 'none').attr('stroke', color).attr('stroke-width', 6)
        .attr('stroke-linecap', 'round').attr('stroke-dasharray', dash).attr('vector-effect', 'non-scaling-stroke');
    } else if (a || b) {
      const city = a || b;
      const p = proj([city.lon, city.lat]);
      const arriving = !!b; // chegada na Europa: seta vem da esquerda; volta: sai por baixo
      const end = arriving ? [0, p[1] + H * 0.12] : [p[0] - W * 0.12, H];
      layer.append('line').attr('x1', p[0]).attr('y1', p[1]).attr('x2', end[0]).attr('y2', end[1])
        .attr('stroke', colors.ink).attr('stroke-width', 3).attr('stroke-dasharray', '10 7')
        .attr('vector-effect', 'non-scaling-stroke').attr('opacity', 0.6);
      floatingLabels.push(arriving ? [8, p[1] + H * 0.12 - 8, `Ida: ${leg.from}`] : [end[0] - 70, H - 30, `Volta: ${leg.to}`]);
    }
  });
}

/** Rota numerada das atividades do dia escolhido. */
function drawDayRoute(layer, proj, addMark) {
  const acts = activitiesOn(ui.mapDay).filter(a => activityCoords(a) && a.city === ui.map);
  const points = acts.map(a => {
    const [lat, lon] = activityCoords(a);
    return proj([lon, lat]);
  });
  const color = cityColor(ui.map);

  layer.append('polyline').attr('points', points.map(p => p.join(',')).join(' ')).attr('fill', 'none')
    .attr('stroke', color).attr('stroke-width', 5).attr('stroke-linejoin', 'round')
    .attr('vector-effect', 'non-scaling-stroke').attr('opacity', 0.85);
  acts.forEach((a, i) => {
    const [x, y] = points[i];
    addMark(x, y, `<circle r="11" fill="${esc(color)}"/><text text-anchor="middle" dy="4" font-size="12" font-weight="800" fill="#fff">${i + 1}</text>`, () => showActivityPanel(a), true);
  });
}

/** Barra de escala (0,5 / 1 / 2 km) no canto inferior esquerdo. */
function drawScaleBar(svg, proj, W, H) {
  const center = proj.invert([W / 2, H / 2]);
  const p1 = proj(center);
  const oneKmLon = center[0] + 1 / (111.32 * Math.cos(center[1] * Math.PI / 180));
  const pxPerKm = Math.abs(proj([oneKmLon, center[1]])[0] - p1[0]);
  const km = pxPerKm > 160 ? 0.5 : pxPerKm < 50 ? 2 : 1;
  svg.append('g').attr('transform', `translate(16,${H - 24})`)
    .html(`<rect width="${pxPerKm * km}" height="6" fill="currentColor"/><text y="-6" font-size="12" fill="currentColor">${km} km</text>`);
}

/* ---------------- painel lateral ---------------- */

function showPlacePanel(p) {
  const lodging = lodgingIn(p.city);
  const fromLodging = lodging && lodging.id !== p.id;
  const km = fromLodging && lodging.lat != null ? travelKm(latLon(lodging), latLon(p)) : null;

  const price = (p.price ? `<b>${esc(p.price)}</b> · ` : '')
    + (+p.cost
      ? `${formatMoney(p.cost, p.cur)} por pessoa · ${formatMoney(p.cost * travelers(), p.cur)} casal`
      : (p.nightly ? `${formatMoney(p.nightly, p.cur)} por noite` : 'Gratuito'));
  const closedDays = (p.closed || []).length ? ` · fecha ${p.closed.map(i => WEEKDAYS[i]).join(', ')}` : '';
  const buttons = externalLink(mapsSearchUrl(latLon(p)), 'Abrir no Maps', 'btn sm')
    + (fromLodging ? externalLink(mapsDirectionsUrl(latLon(lodging), latLon(p), km < 1.6 ? 'walking' : 'transit'), 'Rota da hospedagem', 'btn sm ghost') : '')
    + (safeUrl(p.url) ? externalLink(p.url, 'Site oficial', 'btn sm ghost') : '')
    + `<button class="btn sm ghost" data-act="edit-place" data-id="${esc(p.id)}">Editar</button>`;

  $('#mpanel').innerHTML = `<h3>${esc(p.name)}</h3><p class="small mut">${esc(PLACE_TYPES[p.type]?.label)} · ${esc(cityName(p.city))}</p>`
    + `<p>${esc(p.addr || 'Endereço não cadastrado')}</p>`
    + (p.desc ? `<p>${esc(p.desc)}</p>` : '')
    + (p.dish ? `<p><b>Peça:</b> ${esc(p.dish)}</p>` : '')
    + `<p>${price}</p>`
    + (km != null ? `<p>${formatDistance(km)} da hospedagem <span class="est">(estim.)</span></p>` : '')
    + `<p class="small">Horário: ${esc(p.hours || 'não verificado')}${closedDays}</p>`
    + `<p class="est">${esc(p.src)}</p>`
    + `<div class="row">${buttons}</div>`;
}

function showCityPanel(c) {
  const total = cityForecastBRL(c.id);
  $('#mpanel').innerHTML = `<h3>${esc(c.name)}, ${esc(c.country)}</h3>`
    + `<p>${esc(formatDateLong(c.arrive))} → ${esc(formatDateLong(c.depart))} · ${cityNights(c)} noites</p>`
    + `<p>Custo previsto: <b>${formatBRL(total)}</b> (${formatBRL(total / cityNights(c))}/dia)</p>`
    + `<p>${trip.activities.filter(a => a.city === c.id).length} atividades · ${trip.places.filter(p => p.city === c.id).length} lugares cadastrados</p>`
    + `<button class="btn sm" data-act="mapmode" data-v="${esc(c.id)}">Ver mapa da cidade</button>`;
}

function showActivityPanel(a) {
  const coords = activityCoords(a);
  $('#mpanel').innerHTML = `<h3>${esc(a.start)} · ${esc(a.name)}</h3>`
    + `<p class="small mut">${esc(formatDateLong(a.date))} · ${esc(a.cat)} · ${formatDuration(a.dur)}</p>`
    + `<p>${esc(activityAddress(a))}</p>`
    + (coords ? externalLink(mapsSearchUrl(coords), 'Abrir no Maps', 'btn sm') : '');
}
