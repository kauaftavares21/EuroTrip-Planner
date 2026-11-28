{
/* ===================== utilidades ===================== */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https:\/\//i.test(String(u || '')) ? String(u) : '';
const clone = o => JSON.parse(JSON.stringify(o));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const NF0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const NF2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brl = v => 'R$ ' + NF0.format(Math.round(v || 0));
const money = (v, c) => (c === 'BRL' ? 'R$ ' : c === 'EUR' ? '€ ' : (c || '') + ' ') + NF2.format(+v || 0);
const D = s => { if (!s) return null; const [y, m, d] = String(s).split('-').map(Number); return y ? new Date(y, m - 1, d) : null; };
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmtD = s => { const d = D(s); return d ? `${WD[d.getDay()]}, ${d.getDate()} ${MES[d.getMonth()]}` : '—'; };
const fmtS = s => { const d = D(s); return d ? `${d.getDate()}/${String(d.getMonth() + 1).padStart(2, '0')}` : ''; };
const tmin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const tstr = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const hav = (a, b) => { if (!a || !b) return null; const R = 6371, r = x => x * Math.PI / 180; const dl = r(b[0] - a[0]), dn = r(b[1] - a[1]); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const today = () => iso(new Date());
const num = v => { if (v === '' || v == null) return null; let s = String(v).trim().replace(/[R$€\s]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); const n = parseFloat(s); return isNaN(n) ? null : n; };

/* ===================== listas fixas ===================== */
const CATS = ['Passagens aéreas internacionais', 'Hospedagem', 'Transporte entre cidades', 'Transporte público', 'Táxis e aplicativos de transporte', 'Alimentação', 'Cafeterias e lanches', 'Supermercados', 'Ingressos e atrações', 'Passeios e experiências', 'Seguro viagem', 'Internet e chip internacional', 'Taxas de bagagem', 'Compras e lembranças', 'Documentação', 'Taxas bancárias e câmbio', 'Despesas extras', 'Reserva de emergência'];
const VARCATS = ['Hospedagem', 'Alimentação', 'Cafeterias e lanches', 'Passeios e experiências', 'Compras e lembranças', 'Táxis e aplicativos de transporte', 'Despesas extras'];
const EST = ['planejado', 'cotado', 'reservado', 'pago', 'cancelado', 'reembolsado'];
const AST = ['planejado', 'confirmado', 'realizado', 'cancelado'];
const ACATS = ['Alimentação', 'Atração', 'Museu', 'Passeio', 'Experiência', 'Transporte', 'Hospedagem', 'Descanso', 'Compras'];
const ACOL = { 'Alimentação': '#e6261f', 'Atração': '#0a5cff', 'Museu': '#5b3fd6', 'Passeio': '#00a05a', 'Experiência': '#d6338a', 'Transporte': '#444b57', 'Hospedagem': '#111', 'Descanso': '#9aa3b2', 'Compras': '#ffb400' };
const MODES = ['avião', 'trem', 'ônibus', 'carro', 'barco', 'transporte público', 'a pé'];
const PTYPES = { hospedagem: ['Hospedagem', '#111111', 'square'], restaurante: ['Restaurante', '#e6261f', 'circle'], cafeteria: ['Cafeteria', '#8a4b20', 'circle'], padaria: ['Padaria', '#ffb400', 'circle'], mercado: ['Mercado', '#00a05a', 'circle'], supermercado: ['Supermercado', '#0b6b3f', 'circle'], 'comida-de-rua': ['Comida de rua', '#ff7a00', 'circle'], atracao: ['Atração', '#0a5cff', 'diamond'], estacao: ['Estação', '#7b3fe4', 'triangle'], aeroporto: ['Aeroporto', '#555c68', 'triangle'], encontro: ['Ponto de encontro', '#d6338a', 'star'] };
const FOODT = ['restaurante', 'cafeteria', 'padaria', 'mercado', 'supermercado', 'comida-de-rua'];
const SITS = ['café da manhã', 'almoço barato', 'jantar típico', 'refeição rápida', 'lanche', 'supermercado', 'experiência especial'];
const CURS = ['EUR', 'BRL', 'USD', 'GBP', 'CHF'];
const EN = { Portugal: 'Portugal', Espanha: 'Spain', 'Itália': 'Italy', 'França': 'France', Alemanha: 'Germany', Holanda: 'Netherlands', 'Países Baixos': 'Netherlands', 'Bélgica': 'Belgium', 'Suíça': 'Switzerland', 'Áustria': 'Austria', 'Reino Unido': 'United Kingdom', Irlanda: 'Ireland', 'Grécia': 'Greece', 'Croácia': 'Croatia', 'Tchéquia': 'Czechia', 'República Tcheca': 'Czechia', Hungria: 'Hungary', 'Polônia': 'Poland', Dinamarca: 'Denmark', 'Suécia': 'Sweden', Noruega: 'Norway', 'Finlândia': 'Finland', 'Islândia': 'Iceland', 'Eslovênia': 'Slovenia', 'Eslováquia': 'Slovakia', Luxemburgo: 'Luxembourg', Malta: 'Malta', 'Mônaco': 'Monaco', Vaticano: 'Vatican', Turquia: 'Turkey', Montenegro: 'Montenegro', 'Albânia': 'Albania', 'Romênia': 'Romania', 'Bulgária': 'Bulgaria', 'Sérvia': 'Serbia', 'Estônia': 'Estonia', 'Letônia': 'Latvia', 'Lituânia': 'Lithuania' };
const NAV = [['visao', 'Visão geral'], ['roteiro', 'Roteiro e cronograma'], ['mapa', 'Mapa da viagem'], ['orcamento', 'Orçamento e gastos'], ['transportes', 'Transportes'], ['hospedagem', 'Hospedagem'], ['gastronomia', 'Gastronomia local'], ['passeios', 'Passeios e atrações'], ['dicas', 'Guia de dicas'], ['checklist', 'Checklist e documentos'], ['reservas', 'Reservas e links'], ['config', 'Configurações']];
const SECS = ['settings', 'cities', 'expenses', 'activities', 'legs', 'places', 'checklist', 'links', 'tips', 'dishes'];

/* ===================== estado e persistência ===================== */
const SEED = window.ET_SEED;
let S = null, db = null, canWrite = true, MODE = 'local';
const UI = { exp: { q: '', cat: '', city: '', country: '', status: '', from: '', to: '' }, rv: 'agenda', day: '', act: { city: '', cat: '', status: '', q: '' }, map: 'geral', mapF: {}, mapDay: '', sel: null, food: { city: '', sit: '' }, scen: 'intermediário' };
const CLIENT = uid('c');
const loaded = {}, writing = {}, dirty = {}, timers = {}, lastAt = {};

function blank() { const o = {}; SECS.forEach(k => o[k] = k === 'settings' ? clone(SEED.settings) : []); return o; }
function setSync(t) { $('#sync').textContent = t; }
function saveLocal() { try { localStorage.setItem('eurotrip:v1', JSON.stringify(S)); } catch (e) { } }
function save(sec) {
  if (MODE === 'local') { saveLocal(); setSync('Salvo neste navegador'); return; }
  if (!canWrite) return;
  clearTimeout(timers[sec]); timers[sec] = setTimeout(() => flush(sec), 500);
}
async function flush(sec) {
  if (writing[sec]) { dirty[sec] = true; return; }
  writing[sec] = true; dirty[sec] = false; setSync('Salvando…');
  const at = Date.now(); lastAt[sec] = at;
  try { await db.doc('trip/' + sec).set({ v: S[sec], at, by: CLIENT }); setSync('Tudo salvo · sincronizado'); }
  catch (e) {
    if (e && e.code === 'invalid_argument') { canWrite = false; setSync('Somente leitura: sem permissão para editar'); }
    else if (e && e.code === 'quota_exceeded') setSync('Armazenamento cheio — exporte um backup');
    else { setSync('Falha ao salvar — tentando de novo'); dirty[sec] = true; }
  }
  writing[sec] = false; if (dirty[sec]) setTimeout(() => flush(sec), 800);
}
async function boot() {
  let cl = null;
  try { cl = window.claude && typeof window.claude.use === 'function' ? window.claude : null; } catch (e) { }
  if (cl) { try { db = await cl.use('db'); } catch (e) { db = null; } }
  if (!db) {
    MODE = 'local'; let L = null;
    try { L = JSON.parse(localStorage.getItem('eurotrip:v1')); } catch (e) { }
    S = L && L.settings ? Object.assign(blank(), L) : clone(SEED);
    setSync('Modo local: dados salvos só neste navegador. Exporte um backup em Configurações.'); render(); return;
  }
  MODE = 'db'; S = blank();
  try { const u = await cl.use('user'); if (u && u.can) { const w = await u.can('data.write'); if (w === false) { canWrite = false; } } } catch (e) { }
  let first = true; const tm = setTimeout(() => { setSync('Não foi possível alcançar os dados ainda — o que aparece pode estar desatualizado.'); }, 10000);
  SECS.forEach(sec => {
    db.doc('trip/' + sec).onSnapshot(snap => {
      if (snap.metadata && snap.metadata.hasPendingWrites) return;
      const d = snap.exists ? snap.data() : null;
      if (d && d.by === CLIENT) { loaded[sec] = true; }
      else {
        if (d && d.v != null) S[sec] = clone(d.v); else if (sec === 'settings') S.settings = clone(SEED.settings);
        loaded[sec] = loaded[sec] || (snap.metadata && !snap.metadata.fromCache) || !!d;
        if (Object.keys(loaded).length === SECS.length) { if (first) { clearTimeout(tm); first = false; } setSync(canWrite ? 'Tudo salvo · sincronizado' : 'Somente leitura'); scheduleRender(); }
      }
    }, e => { clearTimeout(tm); setSync('Conexão com os dados encerrada — recarregue a página'); });
  });
}
let rq = 0; function scheduleRender() { cancelAnimationFrame(rq); rq = requestAnimationFrame(() => { if (!$('#dlg').open) render(); }); }
let undoBuf = null;
function mutate(sec, fn, msg) {
  if (MODE === 'db' && !canWrite) { toast('Você tem acesso somente de leitura.'); return; }
  const prev = clone(S[sec]); fn(); save(sec); render();
  if (msg) { undoBuf = { sec, prev }; toast(msg, true); }
}
function toast(m, undo) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(m)}</span>` + (undo ? '<button type="button" id="undoBtn">Desfazer</button>' : '');
  t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 5000);
  if (undo) $('#undoBtn').onclick = () => { if (undoBuf) { S[undoBuf.sec] = undoBuf.prev; save(undoBuf.sec); undoBuf = null; render(); } t.hidden = true; };
}

/* ===================== derivações ===================== */
const T = () => +S.settings.travelers || 2;
const tripDays = () => Math.max(1, diffDays(S.settings.start, S.settings.end) + 1);
const city = id => S.cities.find(c => c.id === id);
const cityName = id => id === 'br' ? 'Brasil' : (city(id)?.name || '—');
const cityColor = id => city(id)?.color || '#9aa3b2';
const countryOf = id => id === 'br' ? 'Brasil' : (city(id)?.country || 'Geral');
const sortedCities = () => [...S.cities].sort((a, b) => (a.arrive || '').localeCompare(b.arrive || ''));
const place = id => S.places.find(p => p.id === id);
const rateOf = e => num(e.rate) || S.settings.rates?.[e.cur] || 1;
const mult = e => e.base === 'pessoa' ? T() : 1;
const estB = e => (+e.est || 0) * mult(e) * rateOf(e);
const paidB = e => (e.paid === null || e.paid === '' || e.paid === undefined) ? null : (+e.paid) * mult(e) * rateOf(e);
const live = e => !['cancelado', 'reembolsado'].includes(e.status);
const prevB = e => { const p = paidB(e); return (e.status === 'pago' || e.status === 'reservado') && p != null ? p : estB(e); };
function fin(list = S.expenses) {
  let est = 0, prev = 0, committed = 0, paid = 0, pending = 0, diff = 0;
  for (const e of list) {
    if (!live(e)) continue; const eb = estB(e), pb = paidB(e), pv = prevB(e);
    est += eb; prev += pv;
    if (e.status === 'pago') { paid += pb ?? eb; if (pb != null) diff += pb - eb; }
    if (e.status === 'reservado' || e.status === 'pago') committed += pv;
    if (e.status !== 'pago') pending += Math.max(0, pv - (pb || 0));
  }
  const b = +S.settings.budget || 0;
  return { est, prev, committed, paid, pending, diff, budget: b, saldo: b - committed, needed: Math.max(0, prev - committed), meta: Math.max(0, prev - (+S.settings.saved || 0)), pct: b ? committed / b : 0, daily: prev / tripDays(), perPerson: prev / T() };
}
const sumBy = (list, key) => { const m = new Map(); list.filter(live).forEach(e => { const k = key(e); m.set(k, (m.get(k) || 0) + prevB(e)); }); return [...m].sort((a, b) => b[1] - a[1]); };
const nights = c => Math.max(1, diffDays(c.arrive, c.depart));
function cityOfDate(d) { const f = sortedCities()[0]; if (f && d < f.arrive) return 'br'; const c = sortedCities().filter(c => c.arrive <= d && d < c.depart).pop(); return c ? c.id : (d < S.settings.start ? 'br' : (sortedCities().slice(-1)[0]?.id || '')); }
const actCoord = a => { const p = place(a.place); if (p && p.lat != null) return [p.lat, p.lon]; return a.lat != null ? [a.lat, a.lon] : null; };
const actAddr = a => a.addr || place(a.place)?.addr || place(a.place)?.name || '';
const dayActs = d => S.activities.filter(a => a.date === d).sort((a, b) => tmin(a.start) - tmin(b.start));
function hop(a, b) {
  const p = actCoord(a), q = actCoord(b); const k = hav(p, q); if (k == null) return null; if (k > 30) return { km: 0, min: 0, mode: 'longa distância', tm: 'transit', long: true }; const km = k * 1.3;
  if (km < 0.05) return { km: 0, min: 0, mode: 'mesmo local', tm: 'walking' };
  if (km < 1.6) return { km, min: Math.ceil(km / 4.5 * 60), mode: 'a pé', tm: 'walking' };
  if (km < 12) return { km, min: Math.ceil(10 + km / 20 * 60), mode: 'transporte público', tm: 'transit' };
  return { km, min: Math.ceil(15 + km / 40 * 60), mode: 'trem, ônibus ou táxi', tm: 'transit' };
}
const gmaps = (p, label) => p ? `https://www.google.com/maps/search/?api=1&query=${p[0]},${p[1]}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(label || '')}`;
const gdir = (a, b, tm) => `https://www.google.com/maps/dir/?api=1&origin=${a[0]},${a[1]}&destination=${b[0]},${b[1]}&travelmode=${tm || 'transit'}`;
const hotelOf = cid => S.places.find(p => p.type === 'hospedagem' && p.city === cid && p.status !== 'cancelado');
const legCost = l => ((+l.pricePP || 0) * T() + (+l.extras || 0)) * (S.settings.rates?.[l.cur] || 1);
const legDoor = l => (+l.dur || 0) + (+l.access || 0) + (+l.advance || 0);
const dur = m => { m = +m || 0; const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h${r ? String(r).padStart(2, '0') : ''}` : `${r} min`; };
const pill = s => `<span class="pill st-${esc(s)}">${esc(s)}</span>`;

function alerts() {
  const out = [], F = fin();
  if (F.budget && F.prev > F.budget) out.push({ l: 'bad', t: `Total previsto (${brl(F.prev)}) ultrapassa o orçamento em ${brl(F.prev - F.budget)}.`, h: 'orcamento' });
  S.expenses.forEach(e => { const p = paidB(e); if (live(e) && p != null && p > estB(e) * 1.02) out.push({ l: 'warn', t: `"${e.name}" saiu ${brl(p - estB(e))} acima do estimado.`, h: 'orcamento' }); });
  const t = today();
  S.expenses.forEach(e => { if (!live(e) || e.status === 'pago' || !e.due) return; const dd = diffDays(t, e.due); if (dd < 0) out.push({ l: 'bad', t: `Vencido há ${-dd} dia(s): "${e.name}".`, h: 'orcamento' }); else if (dd <= 21) out.push({ l: 'warn', t: `Vence em ${dd} dia(s): "${e.name}" (${brl(prevB(e))}).`, h: 'orcamento' }); });
  const cs = S.cities.map(c => ({ c, v: S.expenses.filter(e => live(e) && e.city === c.id).reduce((s, e) => s + prevB(e), 0) / nights(c) }));
  const avg = cs.reduce((s, x) => s + x.v, 0) / (cs.length || 1);
  cs.forEach(x => { if (avg && x.v > avg * 1.3) out.push({ l: 'warn', t: `${x.c.name} custa ${brl(x.v)}/dia, ${Math.round((x.v / avg - 1) * 100)}% acima da média das cidades (${brl(avg)}/dia).`, h: 'orcamento' }); });
  groupLegs().forEach(g => { const ch = g.items.find(l => l.chosen); if (!ch || g.items.length < 2) return; const min = Math.min(...g.items.map(legCost)); if (legCost(ch) > min * 1.4) { const ch2 = g.items.find(l => legCost(l) === min); out.push({ l: 'warn', t: `${g.key}: a opção escolhida (${ch.mode}) custa ${brl(legCost(ch) - min)} a mais que ${ch2.mode}.`, h: 'transportes' }); } });
  S.activities.forEach(a => { const p = place(a.place); if (p && (p.closed || []).includes(D(a.date)?.getDay()) && a.status !== 'cancelado') out.push({ l: 'bad', t: `${p.name} costuma fechar às ${WD[D(a.date).getDay()]}s — está no roteiro em ${fmtD(a.date)}.`, h: 'roteiro' }); });
  return out;
}
function tipsSave() {
  const by = new Map(sumBy(S.expenses, e => e.cat)); const tot = fin().prev || 1, out = [];
  if ((by.get('Hospedagem') || 0) / tot > 0.25) out.push('Hospedagem pesa mais de 25% do total: compare apartamentos com cozinha, bairros vizinhos bem servidos de metrô e tarifas não reembolsáveis só depois das datas fechadas.');
  if ((by.get('Alimentação') || 0) / tot > 0.18) out.push('No almoço, o menú del día (Espanha) e a formule déjeuner (Paris) e pizza al taglio (Itália) custam metade de um jantar. Café da manhã de padaria/supermercado economiza ~€10 por dia para o casal.');
  if ((by.get('Passagens aéreas internacionais') || 0) / tot > 0.3) out.push('Passagens são o maior item: compare saída por GRU e BSB, multidestino × ida e volta pela mesma cidade, e voos de terça/quarta.');
  if ((by.get('Taxas de bagagem') || 0) > 0) out.push('Voando low-cost, viajar só com mala de cabine para os dois evita taxas em cada trecho.');
  out.push('Prado (fim do dia), Notre-Dame, Basílica de São Pedro, Piazzale Michelangelo e mirantes são gratuitos — use-os para equilibrar dias com ingressos caros.');
  return out;
}
function completion() {
  const parts = [];
  const ck = S.checklist; parts.push(['Checklist', ck.filter(c => c.done).length, ck.length]);
  const hs = S.cities.filter(c => S.places.some(p => p.type === 'hospedagem' && p.city === c.id && ['reservado', 'pago'].includes(p.status)) || S.expenses.some(e => e.cat === 'Hospedagem' && e.city === c.id && ['reservado', 'pago'].includes(e.status))); parts.push(['Hospedagens reservadas', hs.length, S.cities.length]);
  const lg = S.legs.filter(l => l.chosen); parts.push(['Transportes reservados', lg.filter(l => ['reservado', 'pago'].includes(l.status)).length, lg.length]);
  const bk = S.activities.filter(a => place(a.place)?.book); parts.push(['Ingressos com reserva', bk.filter(a => a.status === 'confirmado' || a.status === 'realizado').length, bk.length]);
  const ex = S.expenses.filter(live); parts.push(['Despesas comprometidas', ex.filter(e => ['reservado', 'pago'].includes(e.status)).length, ex.length]);
  const valid = parts.filter(p => p[2] > 0); const pct = valid.length ? valid.reduce((s, p) => s + p[1] / p[2], 0) / valid.length : 0;
  return { parts, pct };
}
function groupLegs() { const m = new Map(); S.legs.forEach(l => { const k = `${l.from} → ${l.to}`; if (!m.has(k)) m.set(k, { key: k, items: [] }); m.get(k).items.push(l); }); return [...m.values()].sort((a, b) => (a.items[0].date || '').localeCompare(b.items[0].date || '')); }

/* ===================== componentes ===================== */
const opt = (v, l, sel) => `<option value="${esc(v)}"${String(sel) === String(v) ? ' selected' : ''}>${esc(l ?? v)}</option>`;
const cityOpts = (sel, all = 'Todas as cidades', br = false) => (all ? opt('', all, sel) : '') + (br ? opt('br', 'Brasil (origem)', sel) : '') + sortedCities().map(c => opt(c.id, c.name, sel)).join('');
function bars(rows, max, colorFn) { max = max || Math.max(1, ...rows.map(r => r[1])); return rows.map(([l, v, extra], i) => `<div class="brow"><span title="${esc(l)}">${esc(l)}</span><div class="bar"><span style="width:${Math.max(1, v / max * 100)}%;background:${colorFn ? colorFn(l, i) : 'var(--ink)'}"></span></div><span class="n">${brl(v)}${extra ? ' <span class="mut small">' + extra + '</span>' : ''}</span></div>`).join(''); }
const PAL = ['#0a5cff', '#e6261f', '#ffb400', '#00a05a', '#7b3fe4', '#ff7a00', '#9aa3b2'];
function donut(rows) {
  const top = rows.slice(0, 6); const rest = rows.slice(6).reduce((s, r) => s + r[1], 0); if (rest > 0) top.push(['Outras', rest]);
  const tot = top.reduce((s, r) => s + r[1], 0) || 1; let a = -Math.PI / 2; const R = 70, r = 44;
  const arcs = top.map((x, i) => { const a2 = a + x[1] / tot * Math.PI * 2; const large = a2 - a > Math.PI ? 1 : 0; const p = (ang, rad) => `${80 + rad * Math.cos(ang)},${80 + rad * Math.sin(ang)}`; const d = x[1] / tot > 0.9999 ? `M80,10 A70,70 0 1 1 79.99,10 L79.99,36 A44,44 0 1 0 80,36Z` : `M${p(a, R)} A${R},${R} 0 ${large} 1 ${p(a2, R)} L${p(a2, r)} A${r},${r} 0 ${large} 0 ${p(a, r)}Z`; a = a2; return `<path d="${d}" fill="${PAL[i]}"><title>${esc(x[0])}: ${brl(x[1])}</title></path>`; }).join('');
  return `<div class="donut"><svg viewBox="0 0 160 160" role="img" aria-label="Distribuição por categoria">${arcs}<text x="80" y="76" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">total</text><text x="80" y="94" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor">${esc(brl(tot).replace('R$ ', 'R$'))}</text></svg><div class="lg">${top.map((x, i) => `<div><span><i class="dot" style="background:${PAL[i]}"></i>${esc(x[0])}</span><b class="n">${Math.round(x[1] / tot * 100)}%</b></div>`).join('')}</div></div>`;
}
const POST = [];
function lineChart(id, series) { POST.push(() => { const s = document.getElementById(id); if (!s) return; const draw = () => { const W = s.clientWidth, H = s.clientHeight; if (!W) return; const pad = { l: W < 520 ? 8 : 64, r: 12, t: 12, b: 26 }; const all = series.flatMap(x => x.pts); if (!all.length) { s.innerHTML = ''; return; } const xs = all.map(p => +D(p[0])), x0 = Math.min(...xs), x1 = Math.max(...xs) || x0 + 1, ymax = Math.max(1, ...all.map(p => p[1])); const X = v => pad.l + (W - pad.l - pad.r) * ((+D(v) - x0) / ((x1 - x0) || 1)), Y = v => H - pad.b - (H - pad.t - pad.b) * v / ymax; let g = ''; [0, .5, 1].forEach(f => { const y = Y(ymax * f); g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".12"/>` + (W >= 520 ? `<text x="${pad.l - 6}" y="${y + 4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${esc(brl(ymax * f))}</text>` : ''); }); g += `<text x="${pad.l}" y="${H - 6}" font-size="12" fill="currentColor" opacity=".7">${esc(fmtS(iso(new Date(x0))))}</text><text x="${W - pad.r}" y="${H - 6}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${esc(fmtS(iso(new Date(x1))))}</text>`; series.forEach(se => { if (!se.pts.length) return; g += `<polyline fill="none" stroke="${se.c}" stroke-width="3" stroke-linejoin="round" points="${se.pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`; const l = se.pts[se.pts.length - 1]; g += `<circle cx="${X(l[0])}" cy="${Y(l[1])}" r="4" fill="${se.c}"/>`; }); s.innerHTML = g; }; draw(); const ro = new ResizeObserver(draw); ro.observe(s); }); }
function table(cols, rows, cls = 'stack', foot = '') { return `<div class="scroll"><table class="${cls}"><thead><tr>${cols.map(c => `<th class="${c.n ? 'n' : ''}">${esc(c.h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td class="${c.n ? 'n' : ''}">${c.f(r)}</td>`).join('')}</tr>`).join('')}</tbody>${foot}</table></div>`; }
const link = (u, t = 'abrir ↗') => safeUrl(u) ? `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${esc(t)}</a>` : '';
const empty = (t, btn = '') => `<div class="empty">${esc(t)}${btn ? '<div style="margin-top:12px">' + btn + '</div>' : ''}</div>`;

/* ===================== formulários ===================== */
const SCH = {
  expenses: [['name', 'Nome da despesa', 'text', 1], ['cat', 'Categoria', 'select', CATS], ['city', 'Cidade', 'city'], ['date', 'Data prevista', 'date'], ['due', 'Vencimento', 'date'], ['est', 'Valor estimado', 'number'], ['paid', 'Valor efetivamente pago', 'number'], ['cur', 'Moeda original', 'select', CURS], ['rate', 'Taxa de conversão (vazio = padrão)', 'number'], ['base', 'O valor é', 'select', [['casal', 'para o casal (total)'], ['pessoa', 'por pessoa']]], ['status', 'Status', 'select', EST], ['pay', 'Forma de pagamento', 'text'], ['url', 'Link de referência / comprovante', 'url'], ['notes', 'Observações', 'textarea']],
  activities: [['name', 'Atividade', 'text', 1], ['date', 'Data', 'date'], ['start', 'Início', 'time'], ['dur', 'Duração (min)', 'number'], ['cat', 'Categoria', 'select', ACATS], ['city', 'Cidade', 'cityb'], ['place', 'Local cadastrado', 'place'], ['addr', 'Endereço (se não houver local)', 'text'], ['cost', 'Custo por pessoa', 'number'], ['cur', 'Moeda', 'select', CURS], ['mode', 'Meio de transporte recomendado (vazio = automático)', 'text'], ['status', 'Status', 'select', AST], ['url', 'Link de reserva/ingresso', 'url'], ['rain', 'Alternativa para chuva', 'text'], ['notes', 'Observações', 'textarea']],
  legs: [['from', 'Origem', 'text', 1], ['to', 'Destino', 'text', 1], ['date', 'Data', 'date'], ['time', 'Horário', 'time'], ['mode', 'Modalidade', 'select', MODES], ['op', 'Empresa operadora', 'text'], ['board', 'Local de embarque', 'text'], ['alight', 'Local de desembarque', 'text'], ['dur', 'Duração (min)', 'number'], ['access', 'Tempo até o terminal (min)', 'number'], ['advance', 'Antecedência recomendada (min)', 'number'], ['pricePP', 'Preço por pessoa', 'number'], ['cur', 'Moeda', 'select', CURS], ['extras', 'Taxas adicionais (casal)', 'number'], ['bag', 'Bagagem permitida', 'text'], ['conns', 'Conexões', 'number'], ['url', 'Link para consulta/compra', 'url'], ['status', 'Status da reserva', 'select', EST], ['chosen', 'Opção escolhida para o roteiro', 'check'], ['notes', 'Observações', 'textarea']],
  places: [['name', 'Nome', 'text', 1], ['type', 'Tipo', 'select', Object.entries(PTYPES).map(([k, v]) => [k, v[0]])], ['city', 'Cidade', 'cityb'], ['addr', 'Endereço', 'text'], ['lat', 'Latitude', 'number'], ['lon', 'Longitude', 'number'], ['cuisine', 'Tipo de culinária', 'text'], ['dish', 'Prato recomendado', 'text'], ['price', 'Faixa de preço', 'select', ['', '€', '€€', '€€€']], ['cost', 'Custo médio por pessoa', 'number'], ['cur', 'Moeda', 'select', CURS], ['hours', 'Horário de funcionamento (verificado)', 'text'], ['closed', 'Fecha nos dias', 'days'], ['book', 'Exige reserva/ingresso com horário', 'check'], ['indoor', 'Coberto (bom para chuva)', 'check'], ['tags', 'Situações (separe por vírgula)', 'text'], ['rating', 'Avaliação', 'text'], ['src', 'Fonte da informação', 'text'], ['nightly', 'Diária (hospedagem, casal)', 'number'], ['checkin', 'Check-in', 'date'], ['checkout', 'Check-out', 'date'], ['status', 'Status', 'select', EST], ['url', 'Link oficial / reserva', 'url'], ['desc', 'Descrição', 'textarea']],
  checklist: [['text', 'Item', 'text', 1], ['cat', 'Categoria', 'select', ['Documentos', 'Planejamento', 'Reservas', 'Saúde', 'Dinheiro', 'Tecnologia', 'Bagagem', 'Outros']], ['due', 'Prazo', 'date'], ['done', 'Concluído', 'check'], ['notes', 'Observações', 'textarea']],
  links: [['title', 'Título', 'text', 1], ['cat', 'Categoria', 'text'], ['url', 'Link', 'url'], ['code', 'Código da reserva', 'text'], ['date', 'Data', 'date'], ['status', 'Status', 'select', ['referência', 'reservado', 'pago', 'cancelado']], ['notes', 'Observações', 'textarea']],
  tips: [['country', 'País', 'text'], ['cat', 'Tema', 'text'], ['text', 'Dica', 'textarea', 1]],
  cities: [['name', 'Cidade', 'text', 1], ['country', 'País', 'text', 1], ['arrive', 'Chegada', 'date'], ['depart', 'Saída', 'date'], ['lat', 'Latitude', 'number'], ['lon', 'Longitude', 'number'], ['color', 'Cor da linha', 'color'], ['cur', 'Moeda local', 'select', CURS]]
};
const BLANK = {
  expenses: () => ({ name: '', cat: 'Despesas extras', city: '', date: '', due: '', est: 0, paid: null, cur: 'EUR', rate: null, base: 'casal', status: 'planejado', pay: '', url: '', notes: '', src: '' }),
  activities: () => ({ name: '', date: UI.day || S.settings.start, start: '09:00', dur: 60, cat: 'Atração', city: cityOfDate(UI.day || S.settings.start), place: '', addr: '', cost: 0, cur: 'EUR', mode: '', status: 'planejado', url: '', rain: '', notes: '' }),
  legs: () => ({ from: '', to: '', date: '', time: '', mode: 'trem', op: '', board: '', alight: '', dur: 0, access: 0, advance: 0, pricePP: 0, cur: 'EUR', extras: 0, bag: '', conns: 0, url: '', status: 'cotado', chosen: false, notes: '' }),
  places: () => ({ name: '', type: 'restaurante', city: S.cities[0]?.id || '', addr: '', lat: null, lon: null, cuisine: '', dish: '', price: '', cost: 0, cur: 'EUR', hours: '', closed: [], book: false, indoor: false, tags: '', rating: '', src: '', nightly: null, checkin: '', checkout: '', status: 'planejado', url: '', desc: '' }),
  checklist: () => ({ text: '', cat: 'Outros', due: '', done: false, notes: '' }),
  links: () => ({ title: '', cat: '', url: '', code: '', date: '', status: 'referência', notes: '' }),
  tips: () => ({ country: 'Geral', cat: '', text: '' }),
  cities: () => ({ name: '', country: '', arrive: S.settings.start, depart: S.settings.end, lat: null, lon: null, color: '#7b3fe4', cur: 'EUR' })
};
function field([k, l, t, req, o], v) {
  if (Array.isArray(req)) { o = req; req = 0; }
  const id = 'f_' + k, rq = req ? ' required' : '';
  let inp;
  if (t === 'select') inp = `<select id="${id}" name="${k}">${o.map(x => Array.isArray(x) ? opt(x[0], x[1], v) : opt(x, x || '—', v)).join('')}</select>`;
  else if (t === 'city' || t === 'cityb') inp = `<select id="${id}" name="${k}">${opt('', t === 'city' ? 'Geral (sem cidade)' : '—', v)}${t === 'cityb' ? opt('br', 'Brasil (origem)', v) : ''}${sortedCities().map(c => opt(c.id, c.name, v)).join('')}</select>`;
  else if (t === 'place') inp = `<select id="${id}" name="${k}">${opt('', 'Nenhum', v)}${sortedCities().concat([{ id: 'br', name: 'Brasil' }]).map(c => { const ps = S.places.filter(p => p.city === c.id); return ps.length ? `<optgroup label="${esc(c.name)}">${ps.map(p => opt(p.id, p.name, v)).join('')}</optgroup>` : ''; }).join('')}</select>`;
  else if (t === 'textarea') inp = `<textarea id="${id}" name="${k}"${rq}>${esc(v)}</textarea>`;
  else if (t === 'check') return `<label class="f" style="display:flex;align-items:center;gap:8px"><input type="checkbox" name="${k}" style="width:22px;min-height:22px"${v ? ' checked' : ''}> ${esc(l)}</label>`;
  else if (t === 'days') return `<fieldset class="f w" style="border:0;padding:0;margin:0"><legend class="b small">${esc(l)}</legend><div class="row">${WD.map((d, i) => `<label class="row small" style="gap:4px"><input type="checkbox" name="${k}" value="${i}" style="width:20px;min-height:20px"${(v || []).includes(i) ? ' checked' : ''}>${d}</label>`).join('')}</div></fieldset>`;
  else inp = `<input id="${id}" name="${k}" type="${t === 'number' ? 'text' : t}"${t === 'number' ? ' inputmode="decimal"' : ''} value="${esc(v ?? '')}"${rq}>`;
  return `<label class="f${t === 'textarea' ? ' w' : ''}" for="${id}">${esc(l)}${inp}</label>`;
}
function openForm(sec, obj, onSave, title) {
  const sch = SCH[sec], isNew = !obj; const o = obj ? clone(obj) : BLANK[sec]();
  const dl = $('#dlg');
  dl.innerHTML = `<form method="dialog" id="frm"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(title || (isNew ? 'Adicionar' : 'Editar'))}</h2><button type="button" class="btn sm ghost" id="xClose">Fechar</button></div><div class="fgrid">${sch.map(f => field(f, o[f[0]])).join('')}</div><div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" id="xCancel">Cancelar</button><button class="btn pri" type="submit">Salvar</button></div></form>`;
  const close = () => dl.close(); $('#xClose').onclick = close; $('#xCancel').onclick = close;
  $('#frm').onsubmit = ev => {
    ev.preventDefault(); const fd = new FormData(ev.target);
    sch.forEach(([k, , t]) => { if (t === 'check') o[k] = fd.has(k); else if (t === 'days') o[k] = fd.getAll(k).map(Number); else if (t === 'number') o[k] = num(fd.get(k)); else o[k] = fd.get(k) ?? ''; });
    if (!o.id) o.id = uid(sec[0]); close(); onSave(o, isNew);
  };
  dl.showModal();
}
function crud(sec, id, title) { const list = S[sec]; const ob = id ? list.find(x => x.id === id) : null; openForm(sec, ob, (o, isNew) => mutate(sec, () => { if (isNew) list.push(o); else list[list.indexOf(ob)] = o; }, isNew ? 'Adicionado.' : 'Alterações salvas.'), title); }
function ask(text, okText, fn) { const dl = $('#dlg'); dl.innerHTML = `<form method="dialog"><h2>${esc(text)}</h2><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn ghost" value="n">Cancelar</button><button class="btn pri" value="y" id="askOk">${esc(okText)}</button></div></form>`; dl.onclose = () => { dl.onclose = null; if (dl.returnValue === 'y') fn(); }; dl.returnValue = ''; dl.showModal(); }

/* ===================== páginas ===================== */
function head(t, sub, btns = '') { return `<div class="head"><div><h1>${esc(t)}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="row">${btns}</div></div>`; }
function routeStrip() {
  const cs = sortedCities(); const st = S.settings;
  const s0 = `<div class="stn ext" style="--c:var(--ink)"><i></i><b>${esc(st.origin || 'Origem')}</b><span>${esc(fmtS(st.start))} · ${esc(((st.airports || '').match(/\b[A-Z]{3}\b/g) || ['origem']).join(' / '))}</span></div>`;
  return `<div class="route" role="img" aria-label="Rota da viagem">${s0}${cs.map(c => `<div class="stn" style="--c:${esc(c.color)}"><i></i><b>${esc(c.name)}</b><span>${esc(fmtS(c.arrive))}–${esc(fmtS(c.depart))} · ${nights(c)} noites</span></div>`).join('')}<div class="stn ext" style="--c:var(--ink)"><i></i><b>Volta</b><span>${esc(fmtS(st.end))}</span></div></div>`;
}
function pVisao() {
  const F = fin(), st = S.settings, cs = sortedCities(), countries = new Set(cs.map(c => c.country));
  const dleft = diffDays(today(), st.start); const comp = completion();
  const al = alerts();
  const nextA = S.activities.filter(a => a.status !== 'cancelado' && a.status !== 'realizado').sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)).filter(a => a.date >= today()).slice(0, 6);
  const nextP = S.expenses.filter(e => live(e) && e.status !== 'pago').sort((a, b) => (a.due || a.date || '9').localeCompare(b.due || b.date || '9')).slice(0, 6);
  const pend = S.checklist.filter(c => !c.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')).slice(0, 6);
  const byCat = sumBy(S.expenses, e => e.cat);
  const catCmp = CATS.map(c => { const l = S.expenses.filter(e => e.cat === c && live(e)); return [c, l.reduce((s, e) => s + estB(e), 0), l.filter(e => e.status === 'pago').reduce((s, e) => s + (paidB(e) ?? estB(e)), 0)]; }).filter(r => r[1] || r[2]);
  const ev = [...S.expenses].filter(e => live(e) && (e.date || e.due)).sort((a, b) => (a.date || a.due).localeCompare(b.date || b.due));
  let acc = 0, accP = 0; const ptsPrev = [], ptsPaid = [];
  ev.forEach(e => { acc += prevB(e); ptsPrev.push([e.date || e.due, acc]); if (e.status === 'pago') { accP += paidB(e) ?? estB(e); ptsPaid.push([e.date || e.due, accP]); } });
  lineChart('evo', [{ c: '#0a5cff', pts: ptsPrev }, { c: '#00a05a', pts: ptsPaid }]);
  const K = (l, v, s = '') => `<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`;
  return head(st.name || 'Minha viagem', `${esc(cs.map(c => c.name).join(' → ') || 'Cadastre as cidades em Configurações')} · ${esc(fmtD(st.start))} a ${esc(fmtD(st.end))} · ${T()} viajantes${st.flexible ? ' · datas flexíveis' : ''}`, `<button class="btn" data-act="new-exp">+ Despesa</button><button class="btn pri" data-act="new-act">+ Atividade</button>`)
    + routeStrip()
    + `<div class="grid sec" style="margin-top:12px">`
    + K('Dias para a partida', dleft > 0 ? NF0.format(dleft) : (dleft === 0 ? 'Hoje!' : 'Em viagem'), `${tripDays()} dias de viagem`)
    + K('Países e cidades', `${countries.size} · ${cs.length}`, esc([...countries].join(', ')))
    + K('Orçamento total', brl(F.budget), `previsto: ${brl(F.prev)}`)
    + K('Reservado ou pago', brl(F.committed), `${Math.round(F.pct * 100)}% do orçamento comprometido<div class="bar" style="margin-top:6px"><span style="width:${Math.min(100, F.pct * 100)}%;background:${F.pct > 1 ? 'var(--bad)' : 'var(--blue)'}"></span></div>`)
    + K('Gastos realizados', brl(F.paid), F.diff ? `${F.diff > 0 ? '+' : ''}${brl(F.diff)} vs. estimado` : 'pagos até agora')
    + K('Saldo disponível', brl(F.saldo), 'orçamento − comprometido')
    + K('Falta para completar', brl(F.needed), 'previsto ainda não reservado')
    + K('Custo por pessoa', brl(F.perPerson), `${brl(F.daily)} por dia (casal)`)
    + `</div>`
    + `<div class="g2 sec"><div class="card"><h2>Alertas e pendências</h2>${al.length ? al.slice(0, 6).map(a => `<div class="alert ${a.l}"><a href="#${a.h}">${esc(a.t)}</a></div>`).join('') + (al.length > 6 ? `<p class="small mut">+${al.length - 6} alertas em Orçamento e Roteiro.</p>` : '') : '<div class="alert ok">Nenhum alerta no momento.</div>'}
      <h3 style="margin-top:14px">Checklist</h3>${pend.length ? pend.map(c => `<div class="chk"><input type="checkbox" data-act="chk" data-id="${esc(c.id)}" aria-label="Concluir"><span class="tx">${esc(c.text)}<br><span class="small mut">${esc(c.cat)}${c.due ? ' · até ' + esc(fmtS(c.due)) : ''}</span></span></div>`).join('') : '<p class="mut">Tudo concluído.</p>'}</div>
      <div class="card"><h2>Planejamento ${Math.round(comp.pct * 100)}% concluído</h2><div class="bar" style="height:16px"><span style="width:${comp.pct * 100}%;background:var(--green)"></span></div>${comp.parts.map(p => `<div class="brow"><span>${esc(p[0])}</span><div class="bar"><span style="width:${p[2] ? p[1] / p[2] * 100 : 0}%;background:var(--ink)"></span></div><span class="n">${p[1]}/${p[2]}</span></div>`).join('')}
      <h3 style="margin-top:14px">Próximas reservas e pagamentos</h3>${nextP.length ? table([{ h: 'Despesa', f: e => esc(e.name) }, { h: 'Prazo', f: e => esc(fmtS(e.due || e.date)) }, { h: 'Valor', n: 1, f: e => brl(prevB(e)) }, { h: 'Status', f: e => pill(e.status) }], nextP) : '<p class="mut">Nada pendente.</p>'}</div></div>`
    + `<div class="card sec"><h2>Próximas atividades do roteiro</h2>${nextA.length ? `<ul class="agenda" style="display:grid;gap:8px">${nextA.map(a => `<li class="act"><div class="t">${esc(a.start)}<small>${esc(fmtD(a.date))}</small></div><div><h3>${esc(a.name)}</h3><div class="meta"><i class="dot" style="background:${esc(cityColor(a.city))}"></i>${esc(cityName(a.city))} · ${esc(a.cat)} · ${dur(a.dur)}</div></div></li>`).join('')}</ul>` : empty('Nenhuma atividade futura.')}</div>`
    + `<div class="g2 sec"><div class="card"><h2>Orçamento por categoria</h2>${byCat.length ? donut(byCat) : empty('Sem despesas cadastradas.')}</div>
      <div class="card"><h2>Gastos por cidade e país</h2>${bars(sumBy(S.expenses, e => e.city ? cityName(e.city) : 'Geral (sem cidade)'), 0, l => cityColor(S.cities.find(c => c.name === l)?.id))}<h3 style="margin-top:14px">Por país</h3>${bars(sumBy(S.expenses, e => e.city ? countryOf(e.city) : 'Geral'))}</div></div>`
    + `<div class="g2 sec"><div class="card"><h2>Previsto × real por categoria</h2><p class="small mut">Barra clara: estimado · barra escura: pago</p>${catCmp.map(r => `<div class="brow"><span title="${esc(r[0])}">${esc(r[0])}</span><div><div class="bar" style="height:8px"><span style="width:${r[1] / Math.max(...catCmp.map(x => Math.max(x[1], x[2]))) * 100}%;background:#9ec0ff"></span></div><div class="bar" style="height:8px;margin-top:3px"><span style="width:${r[2] / Math.max(...catCmp.map(x => Math.max(x[1], x[2]))) * 100}%;background:var(--blue)"></span></div></div><span class="n">${brl(r[2])} / ${brl(r[1])}</span></div>`).join('')}</div>
      <div class="card"><h2>Evolução acumulada das despesas</h2><p class="small mut"><i class="dot" style="background:#0a5cff"></i>previsto <i class="dot" style="background:#00a05a;margin-left:10px"></i>pago — pela data de cada despesa</p><div class="fig" style="min-height:240px;background:none;border:0"><svg id="evo"></svg></div></div></div>`;
}

function pOrcamento() {
  const F = fin(), f = UI.exp;
  const list = S.expenses.filter(e => (!f.q || (e.name + e.notes).toLowerCase().includes(f.q.toLowerCase())) && (!f.cat || e.cat === f.cat) && (!f.city || (f.city === '_' ? !e.city : e.city === f.city)) && (!f.country || countryOf(e.city) === f.country) && (!f.status || e.status === f.status) && (!f.from || (e.date || e.due || '') >= f.from) && (!f.to || (e.date || e.due || '9') <= f.to));
  const FF = fin(list); const al = alerts().filter(a => a.h === 'orcamento' || a.h === 'transportes');
  const st = S.settings; const months = Math.max(1, Math.floor(diffDays(today(), st.start) / 30.4));
  const scen = { 'econômico': 0.85, 'intermediário': 1, 'confortável': 1.3 };
  const varT = S.expenses.filter(e => live(e) && VARCATS.includes(e.cat)).reduce((s, e) => s + prevB(e), 0), fixT = F.prev - varT;
  const scRows = Object.entries(scen).map(([k, m]) => { const tot = fixT + varT * m; return [k, tot, Math.max(0, tot - (+st.saved || 0)) / months]; });
  const countries = [...new Set(S.cities.map(c => c.country))];
  const K = (l, v, s = '') => `<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`;
  const byCity = S.cities.map(c => { const v = S.expenses.filter(e => live(e) && e.city === c.id).reduce((s, e) => s + prevB(e), 0); return [c.name, v, `${brl(v / nights(c))}/dia`]; });
  const catRows = CATS.map(c => { const l = S.expenses.filter(e => e.cat === c && live(e)); const est = l.reduce((s, e) => s + estB(e), 0), pv = l.reduce((s, e) => s + prevB(e), 0), pd = l.filter(e => e.status === 'pago').reduce((s, e) => s + (paidB(e) ?? estB(e)), 0); return { c, est, pv, pd, n: l.length }; }).filter(r => r.n);
  return head('Orçamento e planilha de gastos', `Valores convertidos para reais pela taxa de cada despesa (padrão: € 1 = R$ ${NF2.format(st.rates?.EUR || 0)}). <span class="est">${esc(st.rateNote || '')}</span>`, `<button class="btn" data-act="csv">Exportar CSV</button><button class="btn" data-act="xlsx">Exportar Excel</button><button class="btn pri" data-act="new-exp">+ Despesa</button>`)
    + `<div class="grid">${K('Orçamento total', brl(F.budget), `<a href="#config">alterar</a>`)}${K('Total previsto', brl(F.prev), `estimado original: ${brl(F.est)}`)}${K('Pago', brl(F.paid), `diferença real − estimado: ${F.diff > 0 ? '+' : ''}${brl(F.diff)}`)}${K('Pendente', brl(F.pending), 'ainda a pagar')}${K('Saldo disponível', `<span style="color:${F.saldo < 0 ? 'var(--bad)' : 'inherit'}">${brl(F.saldo)}</span>`, 'orçamento − reservado/pago')}${K('% do orçamento usado', Math.round(F.pct * 100) + '%', `previsto = ${F.budget ? Math.round(F.prev / F.budget * 100) : 0}% do orçamento`)}${K('Custo médio diário', brl(F.daily), `${tripDays()} dias · casal`)}${K('Custo por pessoa', brl(F.perPerson))}</div>`
    + `<div class="g2 sec"><div class="card"><h2>Alertas financeiros</h2>${al.length ? al.map(a => `<div class="alert ${a.l}">${esc(a.t)}</div>`).join('') : '<div class="alert ok">Tudo dentro do previsto.</div>'}<h3 style="margin-top:12px">Como economizar sem perder segurança</h3><ul>${tipsSave().map(t => `<li class="small" style="margin:6px 0">${esc(t)}</li>`).join('')}</ul></div>
      <div class="card"><h2>Planejamento de economia</h2><div class="fgrid" style="margin-top:0"><label class="f">Orçamento disponível (R$)<input inputmode="decimal" data-set="budget" value="${esc(st.budget)}"></label><label class="f">Já guardado (R$)<input inputmode="decimal" data-set="saved" value="${esc(st.saved || 0)}"></label></div>
      <p class="small mut">${months} ${months === 1 ? 'mês' : 'meses'} até a partida. Cenários variam hospedagem, alimentação, passeios, compras e extras (−15% / +30%).</p>
      ${table([{ h: 'Cenário', f: r => `<b>${esc(r[0])}</b>` }, { h: 'Total', n: 1, f: r => brl(r[1]) }, { h: 'Guardar por mês', n: 1, f: r => brl(r[2]) }, { h: 'vs. orçamento', n: 1, f: r => `<span style="color:${r[1] > F.budget ? 'var(--bad)' : 'var(--ok)'}">${r[1] > F.budget ? '+' : ''}${brl(r[1] - F.budget)}</span>` }], scRows, '')}
      <p class="small">Meta financeira: faltam <b>${brl(F.meta)}</b> para cobrir o total previsto.</p></div></div>`
    + `<div class="card sec"><h2>Planilha de despesas</h2><div class="filters">
      <input placeholder="Buscar…" data-f="exp.q" value="${esc(f.q)}" aria-label="Buscar">
      <select data-f="exp.cat" aria-label="Categoria">${opt('', 'Todas as categorias', f.cat)}${CATS.map(c => opt(c, c, f.cat)).join('')}</select>
      <select data-f="exp.country" aria-label="País">${opt('', 'Todos os países', f.country)}${countries.map(c => opt(c, c, f.country)).join('')}${opt('Geral', 'Geral', f.country)}</select>
      <select data-f="exp.city" aria-label="Cidade">${cityOpts(f.city)}${opt('_', 'Sem cidade', f.city)}</select>
      <select data-f="exp.status" aria-label="Status">${opt('', 'Todos os status', f.status)}${EST.map(s => opt(s, s, f.status)).join('')}</select>
      <input type="date" data-f="exp.from" value="${esc(f.from)}" aria-label="De">
      <input type="date" data-f="exp.to" value="${esc(f.to)}" aria-label="Até"></div>
      <p class="small mut">${list.length} despesa(s) · previsto ${brl(FF.prev)} · pago ${brl(FF.paid)} · pendente ${brl(FF.pending)}</p>
      ${list.length ? table([
      { h: 'Despesa', f: e => `<b>${esc(e.name)}</b><br><span class="small mut">${esc(e.cat)}</span>${e.notes ? `<br><span class="est">${esc(e.notes)}</span>` : ''}` },
      { h: 'Local', f: e => e.city ? `<i class="dot" style="background:${esc(cityColor(e.city))}"></i>${esc(cityName(e.city))}<br><span class="small mut">${esc(countryOf(e.city))}</span>` : '<span class="mut">Geral</span>' },
      { h: 'Data / venc.', f: e => `${esc(fmtS(e.date))}${e.due ? `<br><span class="small mut">vence ${esc(fmtS(e.due))}</span>` : ''}` },
      { h: 'Estimado', n: 1, f: e => `${money(e.est, e.cur)}<br><span class="small mut">${e.base === 'pessoa' ? 'por pessoa' : 'casal'}</span>` },
      { h: 'Pago', n: 1, f: e => `<input data-inl="paid" data-id="${esc(e.id)}" inputmode="decimal" value="${esc(e.paid ?? '')}" placeholder="—" style="width:90px;text-align:right" aria-label="Valor pago">` },
      { h: 'Taxa', n: 1, f: e => e.cur === 'BRL' ? '—' : `${NF2.format(rateOf(e))}` },
      { h: 'Total R$', n: 1, f: e => `<b>${brl(prevB(e))}</b><br><span class="small mut">${brl(prevB(e) / T())}/pessoa</span>` },
      { h: 'Status', f: e => `<select data-inl="status" data-id="${esc(e.id)}" aria-label="Status" style="min-width:120px">${EST.map(s => opt(s, s, e.status)).join('')}</select>` },
      { h: 'Pagamento', f: e => esc(e.pay) + (e.url ? '<br>' + link(e.url, 'link ↗') : '') },
      { h: 'Ações', f: e => `<div class="row"><button class="btn sm" data-act="edit-exp" data-id="${esc(e.id)}">Editar</button><button class="btn sm ghost" data-act="dup-exp" data-id="${esc(e.id)}">Duplicar</button><button class="btn sm ghost" data-act="del-exp" data-id="${esc(e.id)}">Excluir</button></div>` }
    ], list) : empty('Nenhuma despesa encontrada com esses filtros.', '<button class="btn" data-act="clear-f">Limpar filtros</button>')}</div>`
    + `<div class="g2 sec"><div class="card"><h2>Custo por categoria</h2>${table([{ h: 'Categoria', f: r => esc(r.c) }, { h: 'Estimado', n: 1, f: r => brl(r.est) }, { h: 'Previsto atual', n: 1, f: r => brl(r.pv) }, { h: 'Pago', n: 1, f: r => brl(r.pd) }, { h: '% total', n: 1, f: r => Math.round(r.pv / (F.prev || 1) * 100) + '%' }], catRows)}</div>
      <div class="card"><h2>Custo por cidade</h2>${bars(byCity, 0, l => cityColor(S.cities.find(c => c.name === l)?.id))}<h3 style="margin-top:12px">Por país</h3>${bars(sumBy(S.expenses, e => countryOf(e.city)))}<p class="small mut">Despesas sem cidade (passagens internacionais, seguro etc.) ficam em "Geral".</p></div></div>`;
}

function pRoteiro() {
  const days = []; for (let d = S.settings.start; d <= S.settings.end; d = addDays(d, 1)) days.push(d);
  if (!UI.day || !days.includes(UI.day)) UI.day = days.find(d => d >= today()) || days[0];
  const views = [['agenda', 'Agenda diária'], ['lista', 'Lista'], ['timeline', 'Linha do tempo'], ['calendario', 'Calendário'], ['cidade', 'Por cidade']];
  let body = '';
  if (UI.rv === 'agenda') body = vAgenda(days);
  else if (UI.rv === 'lista') body = vLista();
  else if (UI.rv === 'timeline') body = vTimeline(days);
  else if (UI.rv === 'calendario') body = vCal(days);
  else body = vCidade(days);
  const tot = S.activities.filter(a => a.status !== 'cancelado').reduce((s, a) => s + (+a.cost || 0) * (S.settings.rates?.[a.cur] || 1), 0);
  return head('Roteiro e cronograma', `${S.activities.length} atividades em ${days.length} dias · custo das atividades: ${brl(tot)} por pessoa, ${brl(tot * T())} para o casal. <span class="est">Distâncias e tempos de deslocamento são estimativas em linha reta ×1,3 — abra a rota no Google Maps para o tempo real.</span>`, `<button class="btn pri" data-act="new-act">+ Atividade</button>`)
    + `<div class="tabs" role="group" aria-label="Visualização">${views.map(([k, l]) => `<button aria-pressed="${UI.rv === k}" data-act="rv" data-v="${k}">${l}</button>`).join('')}</div>` + body;
}
function dayChips(days) { return `<div class="days">${days.map(d => { const c = cityOfDate(d); const n = S.activities.filter(a => a.date === d).length; return `<button aria-pressed="${UI.day === d}" data-act="day" data-d="${d}" style="--c:${esc(cityColor(c))}"><b>${esc(fmtD(d))}</b>${esc(cityName(c))} · ${n}</button>`; }).join('')}</div>`; }
function vAgenda(days) {
  const d = UI.day, list = dayActs(d), cid = cityOfDate(d); let km = 0;
  const costPP = list.filter(a => a.status !== 'cancelado').reduce((s, a) => s + (+a.cost || 0) * (S.settings.rates?.[a.cur] || 1), 0);
  const items = list.map((a, i) => {
    let h = ''; if (i) { const p = hop(list[i - 1], a); if (p && p.long) h = `<li class="hop">trecho entre cidades — detalhes em <a href="#transportes">Transportes</a></li>`; else if (p) { km += p.km; const gap = tmin(a.start) - (tmin(list[i - 1].start) + (+list[i - 1].dur || 0)); h = `<li class="hop">${p.min ? `${p.km < 1 ? Math.round(p.km * 1000) + ' m' : NF2.format(p.km) + ' km'} · ~${p.min} min ${esc(a.mode || p.mode)} <span class="est">(estim.)</span> · <a href="${esc(gdir(actCoord(list[i - 1]), actCoord(a), p.tm))}" target="_blank" rel="noopener">rota ↗</a>` : 'mesmo local'}${gap < p.min ? ` · <b style="color:var(--bad)">tempo insuficiente (${gap} min livres)</b>` : ''}</li>`; } }
    const p = place(a.place), co = actCoord(a), closed = p && (p.closed || []).includes(D(a.date).getDay());
    const expd = S.expenses.some(e => e.src === 'act:' + a.id || (p && e.src === 'place:' + p.id));
    return h + `<li class="act" draggable="true" data-drag="${esc(a.id)}"><div class="t"><span class="handle" title="Arraste para reordenar">${esc(a.start)}</span><small>até ${esc(tstr(tmin(a.start) + (+a.dur || 0)))}<br>${dur(a.dur)}</small></div><div>
      <div class="row" style="justify-content:space-between"><h3><i class="dot" style="background:${ACOL[a.cat] || '#999'}"></i>${esc(a.name)}</h3>${pill(a.status)}</div>
      <div class="meta">${esc(a.cat)} · ${esc(actAddr(a))}${co ? ` · <a href="${esc(gmaps(co))}" target="_blank" rel="noopener">mapa ↗</a>` : ''}${a.url || p?.url ? ' · ' + link(a.url || p.url, 'reserva/ingresso ↗') : ''}</div>
      <div class="meta">${+a.cost ? `${money(a.cost, a.cur)} por pessoa · <b>${money(a.cost * T(), a.cur)}</b> casal` : 'Gratuito / sem custo direto'}${p?.book ? ' · <b>exige reserva</b>' : ''}${p?.indoor ? ' · coberto' : ''}</div>
      ${closed ? `<div class="alert bad small" style="margin-top:6px">Este local costuma fechar às ${WD[D(a.date).getDay()]}s.</div>` : ''}${a.rain ? `<div class="meta">☂ Chuva: ${esc(a.rain)}</div>` : ''}${a.notes ? `<div class="est">${esc(a.notes)}</div>` : ''}
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="edit-act" data-id="${esc(a.id)}">Editar</button><button class="btn sm ghost" data-act="mv" data-id="${esc(a.id)}" data-dir="-1" aria-label="Subir">↑</button><button class="btn sm ghost" data-act="mv" data-id="${esc(a.id)}" data-dir="1" aria-label="Descer">↓</button><button class="btn sm ghost" data-act="dup-act" data-id="${esc(a.id)}">Duplicar</button><button class="btn sm ghost" data-act="del-act" data-id="${esc(a.id)}">Remover</button>${+a.cost && !expd && !['Alimentação', 'Transporte', 'Hospedagem'].includes(a.cat) ? `<button class="btn sm ghost" data-act="act2exp" data-id="${esc(a.id)}">Lançar no orçamento</button>` : ''}</div></div></li>`;
  }).join('');
  POST.push(bindDrag);
  return dayChips(days) + `<div class="row" style="justify-content:space-between;margin-bottom:10px"><div><h2 style="margin:0">${esc(fmtD(d))} · ${esc(cityName(cid))}</h2><p class="small mut" style="margin:4px 0 0">${list.length} atividades · ${brl(costPP)} por pessoa · ~${NF2.format(km)} km de deslocamento (estim.)</p></div><div class="row"><button class="btn sm" data-act="recalc">Recalcular horários</button><button class="btn sm" data-act="suggest">Sugerir atividades</button><button class="btn sm pri" data-act="new-act">+ Atividade</button></div></div>`
    + (list.length ? `<ul class="agenda" id="agenda" style="display:grid;gap:6px">${items}</ul>` : empty('Dia livre. Adicione uma atividade ou peça sugestões.', '<button class="btn" data-act="suggest">Sugerir atividades</button>'))
    + `<div id="sugg"></div>`;
}
function vLista() {
  const f = UI.act; const list = S.activities.filter(a => (!f.city || a.city === f.city) && (!f.cat || a.cat === f.cat) && (!f.status || a.status === f.status) && (!f.q || a.name.toLowerCase().includes(f.q.toLowerCase()))).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  return `<div class="filters"><input placeholder="Buscar…" data-f="act.q" value="${esc(f.q)}" aria-label="Buscar"><select data-f="act.city" aria-label="Cidade">${cityOpts(f.city, 'Todas as cidades', true)}</select><select data-f="act.cat" aria-label="Categoria">${opt('', 'Todas as categorias', f.cat)}${ACATS.map(c => opt(c, c, f.cat)).join('')}</select><select data-f="act.status" aria-label="Status">${opt('', 'Todos os status', f.status)}${AST.map(c => opt(c, c, f.status)).join('')}</select></div>`
    + table([{ h: 'Dia', f: a => esc(fmtD(a.date)) }, { h: 'Horário', f: a => `${esc(a.start)}–${esc(tstr(tmin(a.start) + (+a.dur || 0)))}` }, { h: 'Atividade', f: a => `<b>${esc(a.name)}</b><br><span class="small mut">${esc(actAddr(a))}</span>` }, { h: 'Cidade', f: a => `<i class="dot" style="background:${esc(cityColor(a.city))}"></i>${esc(cityName(a.city))}` }, { h: 'Categoria', f: a => esc(a.cat) }, { h: 'Indiv.', n: 1, f: a => +a.cost ? money(a.cost, a.cur) : '—' }, { h: 'Casal', n: 1, f: a => +a.cost ? money(a.cost * T(), a.cur) : '—' }, { h: 'Status', f: a => `<select data-inl-act="status" data-id="${esc(a.id)}" aria-label="Status">${AST.map(s => opt(s, s, a.status)).join('')}</select>` }, { h: '', f: a => `<button class="btn sm" data-act="edit-act" data-id="${esc(a.id)}">Editar</button>` }], list);
}
function vTimeline(days) {
  const H0 = 6 * 60, H1 = 24 * 60, span = H1 - H0;
  return `<div class="tlax"><span>06h</span><span>09h</span><span>12h</span><span>15h</span><span>18h</span><span>21h</span><span>24h</span></div>` + days.map(d => `<div class="small b"><i class="dot" style="background:${esc(cityColor(cityOfDate(d)))}"></i>${esc(fmtD(d))} · ${esc(cityName(cityOfDate(d)))}</div><div class="tl">${dayActs(d).map(a => { const s = Math.max(H0, tmin(a.start)), e = Math.min(H1, tmin(a.start) + (+a.dur || 30)); if (e <= H0) return ''; return `<span data-act="goday" data-d="${d}" title="${esc(a.start + ' ' + a.name)}" style="left:${(s - H0) / span * 100}%;width:${Math.max(.8, (e - s) / span * 100)}%;background:${ACOL[a.cat] || '#999'};${a.cat === 'Descanso' ? 'color:#111' : ''}">${esc(a.name)}</span>`; }).join('')}</div>`).join('') + `<div class="legend">${ACATS.map(c => `<span><i class="dot" style="background:${ACOL[c]}"></i>${c}</span>`).join('')}</div>`;
}
function vCal(days) {
  const ms = [...new Set(days.map(d => d.slice(0, 7)))];
  return `<div class="g2">${ms.map(m => { const [y, mo] = m.split('-').map(Number); const first = new Date(y, mo - 1, 1), n = new Date(y, mo, 0).getDate(); let cells = WD.map(w => `<div class="h">${w}</div>`).join('') + '<div></div>'.repeat(first.getDay());
    for (let i = 1; i <= n; i++) { const d = iso(new Date(y, mo - 1, i)); const inT = days.includes(d); const c = inT ? cityOfDate(d) : ''; const acts = dayActs(d); cells += inT ? `<button class="d in" style="--c:${esc(cityColor(c))};border-top-color:${esc(cityColor(c))}" data-act="goday" data-d="${d}"><b>${i}</b> <span class="small">${esc(cityName(c))}</span><br><span class="small mut">${acts.length} ativ.</span></button>` : `<div class="d out">${i}</div>`; }
    return `<div class="card"><h3 style="margin-bottom:8px">${MES[mo - 1]} ${y}</h3><div class="cal">${cells}</div></div>`; }).join('')}</div>`;
}
function vCidade(days) {
  return sortedCities().concat(S.activities.some(a => a.city === 'br') ? [{ id: 'br', name: 'Brasil (origem)', color: '#111', arrive: '', depart: '' }] : []).map(c => { const acts = S.activities.filter(a => a.city === c.id).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)); const cost = acts.reduce((s, a) => s + (+a.cost || 0) * (S.settings.rates?.[a.cur] || 1), 0); const ds = [...new Set(acts.map(a => a.date))];
    return `<div class="card sec" style="border-top:8px solid ${esc(c.color)}"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(c.name)}</h2><span class="small mut">${c.arrive ? esc(fmtS(c.arrive)) + '–' + esc(fmtS(c.depart)) + ' · ' : ''}${acts.length} atividades · ${brl(cost)}/pessoa</span></div>${ds.map(d => `<h3 style="margin:12px 0 4px;font-size:15px"><a href="#roteiro" data-act="goday" data-d="${d}">${esc(fmtD(d))}</a></h3><div class="small">${acts.filter(a => a.date === d).map(a => `<div style="padding:3px 0"><b>${esc(a.start)}</b> ${esc(a.name)} <span class="mut">· ${esc(a.cat)}</span></div>`).join('')}</div>`).join('')}</div>`; }).join('');
}
function bindDrag() {
  const ul = $('#agenda'); if (!ul) return; let src = null;
  ul.querySelectorAll('[data-drag]').forEach(li => {
    li.addEventListener('dragstart', e => { src = li.dataset.drag; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', src); } catch (x) { } });
    li.addEventListener('dragend', () => li.classList.remove('drag'));
    li.addEventListener('dragover', e => { e.preventDefault(); li.classList.add('over'); });
    li.addEventListener('dragleave', () => li.classList.remove('over'));
    li.addEventListener('drop', e => { e.preventDefault(); li.classList.remove('over'); const dst = li.dataset.drag; if (!src || src === dst) return; const ids = dayActs(UI.day).map(a => a.id); ids.splice(ids.indexOf(src), 1); ids.splice(ids.indexOf(dst) + (ids.indexOf(dst) >= 0 ? 0 : 0), 0, src); reorder(ids, 'Atividade movida e horários recalculados.'); });
  });
}
function reorder(ids, msg) {
  mutate('activities', () => {
    const acts = ids.map(id => S.activities.find(a => a.id === id)); let t = Math.min(...acts.map(a => tmin(a.start)));
    acts.forEach((a, i) => { if (i) { const h = hop(acts[i - 1], a); t = tmin(acts[i - 1].start) + (+acts[i - 1].dur || 0) + (h ? h.min : 10); t = Math.ceil(t / 5) * 5; } a.start = tstr(t); });
  }, msg);
}
function suggest() {
  const d = UI.day, cid = cityOfDate(d), list = dayActs(d), last = list[list.length - 1]; const from = last ? actCoord(last) : (hotelOf(cid) ? [hotelOf(cid).lat, hotelOf(cid).lon] : null);
  const used = new Set(S.activities.map(a => a.place)); const wd = D(d).getDay();
  const cands = S.places.filter(p => p.city === cid && (p.type === 'atracao' || FOODT.includes(p.type)) && !used.has(p.id) && p.lat != null).map(p => ({ p, km: from ? hav(from, [p.lat, p.lon]) * 1.3 : 0, closed: (p.closed || []).includes(wd) })).sort((a, b) => a.closed - b.closed || a.km - b.km).slice(0, 8);
  const el = $('#sugg'); if (!el) return;
  el.innerHTML = `<div class="card sec"><h2>Sugestões perto ${last ? 'da última atividade' : 'da hospedagem'}</h2><p class="small mut">Locais cadastrados em ${esc(cityName(cid))} que ainda não estão no roteiro, ordenados por distância (estimada). Cadastre mais lugares em Gastronomia e Passeios para ampliar as sugestões.</p>${cands.length ? table([{ h: 'Local', f: x => `<b>${esc(x.p.name)}</b><br><span class="small mut">${esc(PTYPES[x.p.type]?.[0])} · ${esc(x.p.desc || x.p.dish || '')}</span>` }, { h: 'Distância', n: 1, f: x => x.km < 1 ? Math.round(x.km * 1000) + ' m' : NF2.format(x.km) + ' km' }, { h: 'Custo pp', n: 1, f: x => +x.p.cost ? money(x.p.cost, x.p.cur) : 'grátis' }, { h: 'Aviso', f: x => x.closed ? '<b style="color:var(--bad)">fecha neste dia</b>' : (x.p.book ? 'exige reserva' : '') }, { h: '', f: x => `<button class="btn sm" data-act="addsug" data-id="${esc(x.p.id)}">Adicionar</button>` }], cands) : empty('Sem mais locais cadastrados nesta cidade.')}</div>`;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- mapa ---------- */
let GEO = null;
fetch('europe.json').then(r => r.json()).then(t => { GEO = window.topojson ? topojson.feature(t, t.objects.c) : false; if (route() === 'mapa') render(); }).catch(() => { GEO = false; if (route() === 'mapa') render(); });
function pMapa() {
  const m = UI.map, isCity = m !== 'geral';
  const types = isCity ? Object.keys(PTYPES) : ['aeroporto', 'estacao', 'hospedagem', 'atracao'];
  types.forEach(t => { if (UI.mapF[t] === undefined) UI.mapF[t] = isCity || t !== 'atracao'; });
  POST.push(drawMap);
  const cid = isCity ? m : null; const daysC = cid ? [...new Set(S.activities.filter(a => a.city === cid).map(a => a.date))].sort() : [];
  return head('Mapa da viagem', isCity ? `${esc(cityName(m))}: hospedagem, comida, atrações e transporte. Clique num marcador para ver detalhes.` : 'Países, cidades, ordem e deslocamentos. Arraste e use a roda do mouse ou pinça para aproximar.', '')
    + `<div class="tabs">${[['geral', 'Visão geral']].concat(sortedCities().map(c => [c.id, c.name])).map(([k, l]) => `<button aria-pressed="${m === k}" data-act="mapmode" data-v="${esc(k)}">${esc(l)}</button>`).join('')}</div>`
    + `<div class="legend">${types.map(t => `<label><input type="checkbox" data-mapf="${t}"${UI.mapF[t] ? ' checked' : ''}><i class="dot" style="background:${PTYPES[t][1]}"></i>${PTYPES[t][0]}</label>`).join('')}${isCity ? `<label>Rota do dia <select data-act-change="mapday" style="min-height:36px;width:auto">${opt('', 'nenhuma', UI.mapDay)}${daysC.map(d => opt(d, fmtD(d), UI.mapDay)).join('')}</select></label>` : `<span class="small mut">Linha cheia: trem · tracejada: avião · pontilhada: ônibus/barco</span>`}</div>`
    + `<div class="mapwrap"><div class="fig" id="map" style="min-height:520px"></div><div class="card panel" id="mpanel"><p class="mut">Clique num marcador para ver nome, endereço, preço, distância e links.</p></div></div>`
    + (isCity ? '' : `<div class="card sec"><h2>Trechos da viagem</h2>${legTable(S.legs.filter(l => l.chosen))}</div>`);
}
function legTable(list) { return table([{ h: 'Trecho', f: l => `<b>${esc(l.from)} → ${esc(l.to)}</b><br><span class="small mut">${esc(fmtD(l.date))} ${esc(l.time)}</span>` }, { h: 'Modalidade', f: l => `${esc(l.mode)}<br><span class="small mut">${esc(l.op)}</span>` }, { h: 'Distância', n: 1, f: l => { const a = S.cities.find(c => c.name === l.from), b = S.cities.find(c => c.name === l.to); return a && b ? NF0.format(hav([a.lat, a.lon], [b.lat, b.lon])) + ' km<br><span class="est">linha reta</span>' : '—'; } }, { h: 'Tempo', n: 1, f: l => `${dur(l.dur)}<br><span class="small mut">porta a porta ${dur(legDoor(l))}</span>` }, { h: 'Casal', n: 1, f: l => brl(legCost(l)) + '<br><span class="est">estimativa</span>' }, { h: 'Conexões', n: 1, f: l => esc(l.conns || 0) }, { h: 'Instruções', f: l => `${esc(l.board)} → ${esc(l.alight)}${l.bag ? `<br><span class="small mut">${esc(l.bag)}</span>` : ''}` }, { h: 'Links', f: l => { const a = S.cities.find(c => c.name === l.from), b = S.cities.find(c => c.name === l.to); return (a && b ? `<a href="${esc(gdir([a.lat, a.lon], [b.lat, b.lon], 'transit'))}" target="_blank" rel="noopener">rota ↗</a><br>` : '') + link(l.url, 'comprar ↗'); } }], list); }
function drawMap() {
  const box = $('#map'); if (!box) return;
  if (!window.d3) { box.innerHTML = '<div class="empty" style="margin:20px">Biblioteca de mapas indisponível nesta visualização.</div>'; return; }
  const W = box.clientWidth, H = box.clientHeight, isCity = UI.map !== 'geral';
  const svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} ${H}`); const g = svg.append('g');
  const dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark';
  const land = dark ? '#1b2230' : '#ffffff', stroke = dark ? '#3a4456' : '#c9ced8', hi = dark ? '#2a3b5a' : '#fff4d6';
  let pts, proj;
  if (!isCity) { pts = S.cities.filter(c => c.lat != null).map(c => [c.lon, c.lat]); if (!pts.length) pts = [[-5, 40], [15, 45]]; proj = d3.geoConicConformal().parallels([36, 50]).rotate([-6, 0]).fitExtent([[W * .14, H * .16], [W * .86, H * .84]], { type: 'MultiPoint', coordinates: pts }); if (proj.scale() > 4000) proj.scale(4000); }
  else { const cid = UI.map; pts = S.places.filter(p => p.city === cid && p.lat != null && p.type !== 'aeroporto').map(p => [p.lon, p.lat]).concat(S.activities.filter(a => a.city === cid && !a.place && a.lat != null).map(a => [a.lon, a.lat])); const c = city(cid); if (!pts.length && c) pts = [[c.lon - .02, c.lat - .02], [c.lon + .02, c.lat + .02]]; proj = d3.geoMercator().fitExtent([[40, 40], [W - 40, H - 40]], { type: 'MultiPoint', coordinates: pts }); }
  const path = d3.geoPath(proj);
  if (GEO) { const visited = new Set(S.cities.map(c => EN[c.country] || c.country)); g.append('g').selectAll('path').data(GEO.features).join('path').attr('d', path).attr('fill', d => !isCity && visited.has(d.properties.name) ? hi : land).attr('stroke', stroke).attr('stroke-width', isCity ? 0 : 1).attr('vector-effect', 'non-scaling-stroke').attr('opacity', isCity ? .55 : 1); }
  if (isCity) { const ex = [proj.invert([0, H]), proj.invert([W, 0])]; const gr = d3.geoGraticule().extent([[ex[0][0] - .01, ex[0][1] - .01], [ex[1][0] + .01, ex[1][1] + .01]]).step([.01, .01]); g.append('path').datum(gr()).attr('d', path).attr('fill', 'none').attr('stroke', stroke).attr('stroke-width', .5).attr('vector-effect', 'non-scaling-stroke').attr('opacity', .6); }
  const marks = g.append('g'); const lbl = [];
  const addMark = (x, y, html, onClick, z) => { const m = marks.append('g').attr('class', 'mk').attr('data-x', x).attr('data-y', y).attr('transform', `translate(${x},${y})`).style('cursor', 'pointer').html(html); if (onClick) m.on('click', ev => { ev.stopPropagation(); onClick(); }); if (z) m.raise(); return m; };
  const sym = (t, s = 120) => d3.symbol().type({ square: d3.symbolSquare, circle: d3.symbolCircle, diamond: d3.symbolDiamond, triangle: d3.symbolTriangle, star: d3.symbolStar }[PTYPES[t]?.[2] || 'circle']).size(s)();
  const routeG = g.insert('g', () => marks.node());
  if (!isCity) {
    S.legs.filter(l => l.chosen).forEach(l => {
      const a = S.cities.find(c => c.name === l.from), b = S.cities.find(c => c.name === l.to);
      const dash = l.mode === 'avião' ? '10 7' : (l.mode === 'ônibus' || l.mode === 'barco') ? '2 6' : null;
      const col = a ? a.color : (b ? b.color : '#111');
      if (a && b) routeG.append('path').datum({ type: 'LineString', coordinates: [[a.lon, a.lat], [b.lon, b.lat]] }).attr('d', path).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 6).attr('stroke-linecap', 'round').attr('stroke-dasharray', dash).attr('vector-effect', 'non-scaling-stroke');
      else if (a || b) { const c = a || b; const p = proj([c.lon, c.lat]); const ex = b ? [0, p[1] + H * .12] : [p[0] - W * .12, H]; routeG.append('line').attr('x1', p[0]).attr('y1', p[1]).attr('x2', ex[0]).attr('y2', ex[1]).attr('stroke', dark ? '#eef0f3' : '#111').attr('stroke-width', 3).attr('stroke-dasharray', '10 7').attr('vector-effect', 'non-scaling-stroke').attr('opacity', .6); lbl.push(b ? [8, p[1] + H * .12 - 8, `Ida: ${l.from}`] : [ex[0] - 70, H - 30, `Volta: ${l.to}`]); }
    });
  } else if (UI.mapDay) {
    const acts = dayActs(UI.mapDay).filter(a => actCoord(a) && a.city === UI.map); const cs = acts.map(a => { const c = actCoord(a); return proj([c[1], c[0]]); });
    routeG.append('polyline').attr('points', cs.map(p => p.join(',')).join(' ')).attr('fill', 'none').attr('stroke', cityColor(UI.map)).attr('stroke-width', 5).attr('stroke-linejoin', 'round').attr('vector-effect', 'non-scaling-stroke').attr('opacity', .85);
    acts.forEach((a, i) => { const p = cs[i]; addMark(p[0], p[1], `<circle r="11" fill="${esc(cityColor(UI.map))}"/><text text-anchor="middle" dy="4" font-size="12" font-weight="800" fill="#fff">${i + 1}</text>`, () => panelAct(a), true); });
  }
  const showP = S.places.filter(p => p.lat != null && UI.mapF[p.type] && (isCity ? p.city === UI.map : (p.type !== 'hospedagem' || true)) && (isCity || p.city !== 'br'));
  showP.forEach(p => { const xy = proj([p.lon, p.lat]); if (!xy || xy[0] < -50 || xy[0] > W + 50 || xy[1] < -50 || xy[1] > H + 50) return; const conf = ['reservado', 'pago'].includes(p.status);
    addMark(xy[0], xy[1], `<path d="${sym(p.type, isCity ? 170 : 90)}" fill="${PTYPES[p.type][1]}" stroke="#fff" stroke-width="1.5" ${p.type === 'hospedagem' && !conf ? 'fill-opacity=".55"' : ''}/>` + (isCity ? `<text x="9" y="4" font-size="12" font-weight="600" paint-order="stroke" stroke="${dark ? '#0e1116' : '#fff'}" stroke-width="3" fill="currentColor">${esc(p.name.length > 30 ? p.name.slice(0, 28) + '…' : p.name)}</text>` : ''), () => panelPlace(p)); });
  if (!isCity) sortedCities().forEach(c => { const xy = proj([c.lon, c.lat]); addMark(xy[0], xy[1], `<circle r="12" fill="${dark ? '#0e1116' : '#fff'}" stroke="${esc(c.color)}" stroke-width="6"/><text x="18" y="-4" font-size="16" font-weight="800" paint-order="stroke" stroke="${dark ? '#0e1116' : '#fff'}" stroke-width="4" fill="currentColor">${esc(c.name)}</text><text x="18" y="13" font-size="12" paint-order="stroke" stroke="${dark ? '#0e1116' : '#fff'}" stroke-width="3" fill="currentColor" opacity=".8">${esc(fmtS(c.arrive))}–${esc(fmtS(c.depart))}</text>`, () => panelCity(c), true); });
  lbl.forEach(([x, y, t]) => addMark(x, y, `<text font-size="13" font-weight="700" paint-order="stroke" stroke="${dark ? '#0e1116' : '#fff'}" stroke-width="3" fill="currentColor">${esc(t)}</text>`));
  if (isCity) { const c = proj.invert([W / 2, H / 2]); const p1 = proj(c), lon2 = c[0] + 1 / (111.32 * Math.cos(c[1] * Math.PI / 180)); const px = Math.abs(proj([lon2, c[1]])[0] - p1[0]); const kmv = px > 160 ? .5 : px < 50 ? 2 : 1; svg.append('g').attr('transform', `translate(16,${H - 24})`).html(`<rect width="${px * kmv}" height="6" fill="currentColor"/><text y="-6" font-size="12" fill="currentColor">${kmv} km</text>`); }
  const zoom = d3.zoom().scaleExtent([1, isCity ? 12 : 60]).on('zoom', e => { g.attr('transform', e.transform); marks.selectAll('.mk').attr('transform', function () { return `translate(${this.dataset.x},${this.dataset.y}) scale(${1 / e.transform.k})`; }); });
  svg.call(zoom);
}
function panelPlace(p) {
  const h = hotelOf(p.city); const k = h && h.id !== p.id && h.lat != null ? hav([h.lat, h.lon], [p.lat, p.lon]) * 1.3 : null;
  $('#mpanel').innerHTML = `<h3>${esc(p.name)}</h3><p class="small mut">${esc(PTYPES[p.type]?.[0])} · ${esc(cityName(p.city))}</p><p>${esc(p.addr || 'Endereço não cadastrado')}</p>${p.desc ? `<p>${esc(p.desc)}</p>` : ''}${p.dish ? `<p><b>Peça:</b> ${esc(p.dish)}</p>` : ''}<p>${p.price ? `<b>${esc(p.price)}</b> · ` : ''}${+p.cost ? `${money(p.cost, p.cur)} por pessoa · ${money(p.cost * T(), p.cur)} casal` : (p.nightly ? `${money(p.nightly, p.cur)} por noite` : 'Gratuito')}</p>${k != null ? `<p>${k < 1 ? Math.round(k * 1000) + ' m' : NF2.format(k) + ' km'} da hospedagem <span class="est">(estim.)</span></p>` : ''}<p class="small">Horário: ${esc(p.hours || 'não verificado')}${(p.closed || []).length ? ` · fecha ${p.closed.map(i => WD[i]).join(', ')}` : ''}</p><p class="est">${esc(p.src)}</p><div class="row"><a class="btn sm" href="${esc(gmaps([p.lat, p.lon]))}" target="_blank" rel="noopener">Abrir no Maps</a>${h && h.id !== p.id ? `<a class="btn sm ghost" href="${esc(gdir([h.lat, h.lon], [p.lat, p.lon], k < 1.6 ? 'walking' : 'transit'))}" target="_blank" rel="noopener">Rota da hospedagem</a>` : ''}${safeUrl(p.url) ? `<a class="btn sm ghost" href="${esc(p.url)}" target="_blank" rel="noopener">Site oficial</a>` : ''}<button class="btn sm ghost" data-act="edit-place" data-id="${esc(p.id)}">Editar</button></div>`;
}
function panelCity(c) { const F = S.expenses.filter(e => live(e) && e.city === c.id).reduce((s, e) => s + prevB(e), 0); $('#mpanel').innerHTML = `<h3>${esc(c.name)}, ${esc(c.country)}</h3><p>${esc(fmtD(c.arrive))} → ${esc(fmtD(c.depart))} · ${nights(c)} noites</p><p>Custo previsto: <b>${brl(F)}</b> (${brl(F / nights(c))}/dia)</p><p>${S.activities.filter(a => a.city === c.id).length} atividades · ${S.places.filter(p => p.city === c.id).length} lugares cadastrados</p><button class="btn sm" data-act="mapmode" data-v="${esc(c.id)}">Ver mapa da cidade</button>`; }
function panelAct(a) { const co = actCoord(a); $('#mpanel').innerHTML = `<h3>${esc(a.start)} · ${esc(a.name)}</h3><p class="small mut">${esc(fmtD(a.date))} · ${esc(a.cat)} · ${dur(a.dur)}</p><p>${esc(actAddr(a))}</p>${co ? `<a class="btn sm" href="${esc(gmaps(co))}" target="_blank" rel="noopener">Abrir no Maps</a>` : ''}`; }

/* ---------- transportes ---------- */
function pTransportes() {
  const groups = groupLegs();
  return head('Transportes e deslocamentos', 'Compare avião, trem, ônibus e barco pelo custo completo (passagem + taxas) e pelo tempo porta a porta (viagem + acesso ao terminal + antecedência). <span class="est">Preços são estimativas de planejamento, não cotações confirmadas.</span>', `<button class="btn pri" data-act="new-leg">+ Trecho</button>`)
    + (groups.length ? groups.map(g => {
      const its = g.items, minC = Math.min(...its.map(legCost)), minT = Math.min(...its.map(legDoor));
      const score = l => 0.55 * legCost(l) / (minC || 1) + 0.35 * legDoor(l) / (minT || 1) + 0.1 * (1 + (+l.conns || 0));
      const best = its.length > 1 ? its.reduce((a, b) => score(a) <= score(b) ? a : b) : null;
      return `<div class="card sec"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(g.key)}</h2><span class="small mut">${esc(fmtD(its[0].date))}</span></div>${its.length > 1 ? `<p class="small mut">${its.length} alternativas. Pontuação = 55% custo + 35% tempo porta a porta + 10% conexões.</p>` : ''}
      ${table([{ h: 'Opção', f: l => `<b>${esc(l.mode)}</b>${l.chosen ? ' <span class="pill st-confirmado">escolhida</span>' : ''}${best === l ? ' <span class="pill st-cotado">melhor equilíbrio</span>' : ''}${its.length > 1 && legCost(l) === minC ? ' <span class="pill">mais barata</span>' : ''}${its.length > 1 && legDoor(l) === minT ? ' <span class="pill">mais rápida</span>' : ''}<br><span class="small mut">${esc(l.op)}</span>` },
      { h: 'Saída', f: l => `${esc(l.time)} · ${esc(l.board)}<br><span class="small mut">→ ${esc(l.alight)}</span>` },
      { h: 'Duração', n: 1, f: l => dur(l.dur) }, { h: 'Porta a porta', n: 1, f: l => dur(legDoor(l)) + `<br><span class="small mut">+${dur(l.access)} acesso, ${dur(l.advance)} antecedência</span>` },
      { h: 'Por pessoa', n: 1, f: l => money(l.pricePP, l.cur) }, { h: 'Casal + taxas', n: 1, f: l => `<b>${brl(legCost(l))}</b>${+l.extras ? `<br><span class="small mut">inclui ${money(l.extras, l.cur)} taxas</span>` : ''}` },
      { h: 'Bagagem', f: l => esc(l.bag || '—') }, { h: 'Conexões', n: 1, f: l => esc(l.conns || 0) }, { h: 'Status', f: l => pill(l.status) },
      { h: 'Ações', f: l => `<div class="row">${link(l.url, 'consultar ↗')}<button class="btn sm" data-act="edit-leg" data-id="${esc(l.id)}">Editar</button>${!l.chosen ? `<button class="btn sm ghost" data-act="choose-leg" data-id="${esc(l.id)}">Escolher</button>` : ''}${l.chosen && !S.expenses.some(e => e.src === 'leg:' + l.id) ? `<button class="btn sm ghost" data-act="leg2exp" data-id="${esc(l.id)}">Lançar no orçamento</button>` : ''}<button class="btn sm ghost" data-act="del-leg" data-id="${esc(l.id)}">Excluir</button></div>` }], its)}
      ${its.some(l => l.notes) ? its.filter(l => l.notes).map(l => `<p class="est">${esc(l.mode)}: ${esc(l.notes)}</p>`).join('') : ''}</div>`; }).join('') : empty('Nenhum trecho cadastrado.'));
}

/* ---------- hospedagem ---------- */
function pHospedagem() {
  return head('Hospedagem', 'Uma hospedagem por cidade, com diária, noites e status. Use "Lançar no orçamento" para levar o custo à planilha.', `<button class="btn pri" data-act="new-hotel">+ Hospedagem</button>`)
    + sortedCities().map(c => { const hs = S.places.filter(p => p.type === 'hospedagem' && p.city === c.id);
      return `<div class="card sec" style="border-top:8px solid ${esc(c.color)}"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(c.name)}</h2><span class="small mut">${esc(fmtD(c.arrive))} → ${esc(fmtD(c.depart))} · ${nights(c)} noites</span></div>
      ${hs.length ? hs.map(h => { const n = h.checkin && h.checkout ? Math.max(1, diffDays(h.checkin, h.checkout)) : nights(c); const tot = (+h.nightly || 0) * n; const inB = S.expenses.some(e => e.src === 'place:' + h.id);
        return `<div style="margin-top:12px"><div class="row" style="justify-content:space-between"><h3>${esc(h.name)}</h3>${pill(h.status)}</div><p class="small">${esc(h.addr || '')} ${esc(h.desc || '')}</p><p>${h.nightly ? `${money(h.nightly, h.cur)}/noite × ${n} = <b>${money(tot, h.cur)}</b> (${brl(tot * (S.settings.rates?.[h.cur] || 1))}) <span class="est">estimativa</span>` : 'Diária não informada'}${h.rating ? ` · nota ${esc(h.rating)}` : ''}</p><p class="small mut">Check-in ${esc(fmtS(h.checkin) || '—')} · check-out ${esc(fmtS(h.checkout) || '—')}</p><div class="row">${h.lat != null ? `<a class="btn sm ghost" href="${esc(gmaps([h.lat, h.lon]))}" target="_blank" rel="noopener">Mapa</a>` : ''}${link(h.url, 'reserva ↗')}<button class="btn sm" data-act="edit-place" data-id="${esc(h.id)}">Editar</button>${!inB && h.nightly ? `<button class="btn sm ghost" data-act="hotel2exp" data-id="${esc(h.id)}">Lançar no orçamento</button>` : (inB ? '<span class="small mut">já está no orçamento</span>' : '')}<button class="btn sm ghost" data-act="del-place" data-id="${esc(h.id)}">Excluir</button></div></div>`; }).join('') : empty('Sem hospedagem cadastrada.', `<button class="btn" data-act="new-hotel" data-city="${esc(c.id)}">Adicionar</button>`)}
      <p class="small mut" style="margin-top:10px">Procurar: ${link('https://www.booking.com/searchresults.html?ss=' + encodeURIComponent(c.name) + '&checkin=' + c.arrive + '&checkout=' + c.depart + '&group_adults=' + T(), 'Booking ↗')} · ${link('https://www.airbnb.com.br/s/' + encodeURIComponent(c.name) + '/homes?checkin=' + c.arrive + '&checkout=' + c.depart + '&adults=' + T(), 'Airbnb ↗')}</p></div>`; }).join('')
    + `<div class="card sec"><h2>O que priorizar</h2><p>${esc(S.settings.lodging)}. Prefira cancelamento grátis até fechar datas, nota alta em limpeza e segurança, e no máximo 10 minutos a pé do metrô.</p></div>`;
}

/* ---------- gastronomia ---------- */
function pGastronomia() {
  const f = UI.food; const list = S.places.filter(p => FOODT.includes(p.type) && (!f.city || p.city === f.city) && (!f.sit || (p.tags || '').toLowerCase().includes(f.sit)));
  return head('Gastronomia local e alimentação econômica', 'Comida típica gastando pouco: mercados, padarias, balcões e menus do dia. <span class="est">Preços médios estimados; horários devem ser verificados antes.</span>', `<button class="btn pri" data-act="new-food">+ Lugar para comer</button>`)
    + `<div class="g2"><div class="card"><h2>Pratos típicos para provar</h2>${(S.dishes || []).map(d => `<p><b>${esc(d.country)}:</b> ${esc(d.items)}</p>`).join('')}</div>
      <div class="card"><h2>Orçamento diário de referência</h2><p class="small">Para o casal, estilo econômico: café da manhã de padaria €8–12 · almoço (menú del día / formule déjeuner / pizza al taglio) €20–30 · jantar simples €35–50 · cafés e lanches €8–12. <span class="est">Faixas estimadas.</span></p>${bars(sumBy(S.expenses.filter(e => ['Alimentação', 'Cafeterias e lanches', 'Supermercados'].includes(e.cat)), e => e.city ? cityName(e.city) : 'Geral'), 0, l => cityColor(S.cities.find(c => c.name === l)?.id))}</div></div>`
    + `<div class="card sec"><div class="filters"><select data-f="food.city" aria-label="Cidade">${cityOpts(f.city)}</select><select data-f="food.sit" aria-label="Situação">${opt('', 'Todas as situações', f.sit)}${SITS.map(s => opt(s, s, f.sit)).join('')}</select></div>`
    + (list.length ? table([{ h: 'Lugar', f: p => `<b>${esc(p.name)}</b><br><span class="small mut">${esc(PTYPES[p.type][0])}${p.cuisine ? ' · ' + esc(p.cuisine) : ''}</span>` }, { h: 'Cidade', f: p => `<i class="dot" style="background:${esc(cityColor(p.city))}"></i>${esc(cityName(p.city))}` }, { h: 'Peça', f: p => esc(p.dish || '—') }, { h: 'Por pessoa', n: 1, f: p => `${esc(p.price)} ${+p.cost ? money(p.cost, p.cur) : ''}` }, { h: 'Casal', n: 1, f: p => +p.cost ? money(p.cost * T(), p.cur) : '—' }, { h: 'Da hospedagem', n: 1, f: p => { const h = hotelOf(p.city); const k = h && p.lat != null ? hav([h.lat, h.lon], [p.lat, p.lon]) * 1.3 : null; return k == null ? '—' : (k < 1 ? Math.round(k * 1000) + ' m' : NF2.format(k) + ' km'); } }, { h: 'Situações', f: p => esc(p.tags || '') }, { h: 'Horário', f: p => `${esc(p.hours || 'verificar')}${(p.closed || []).length ? `<br><span class="small mut">fecha ${p.closed.map(i => WD[i]).join(', ')}</span>` : ''}` }, { h: 'Links', f: p => `${p.lat != null ? `<a href="${esc(gmaps([p.lat, p.lon]))}" target="_blank" rel="noopener">mapa ↗</a> ` : ''}${link(p.url, 'site ↗')}<br><span class="est">${esc(p.src)}</span>` }, { h: '', f: p => `<button class="btn sm" data-act="edit-place" data-id="${esc(p.id)}">Editar</button> <button class="btn sm ghost" data-act="toact" data-id="${esc(p.id)}">+ Roteiro</button>` }], list) : empty('Nada encontrado com esses filtros.'))
    + `</div><div class="card sec"><h2>Supermercados</h2><p>Redes para café da manhã, água e lanches: Mercadona, Dia e Carrefour Express (Espanha), Monoprix, Franprix e Carrefour City (França), Coop e Migros (Suíça — onde comer de mercado faz mais diferença), Carrefour, Conad, Esselunga e Pam (Itália). Garrafa de água de 1,5 L sai muito mais barata no mercado do que em quiosques turísticos.</p></div>`;
}

/* ---------- passeios ---------- */
function pPasseios() {
  return head('Passeios e atrações', 'Ingressos, reservas obrigatórias, dias de fechamento e alternativas cobertas para dias de chuva.', `<button class="btn pri" data-act="new-attr">+ Atração</button>`)
    + sortedCities().map(c => { const as = S.places.filter(p => p.type === 'atracao' && p.city === c.id); const tot = as.reduce((s, p) => s + (+p.cost || 0), 0);
      return `<div class="card sec" style="border-top:8px solid ${esc(c.color)}"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(c.name)}</h2><span class="small mut">${as.length} atrações · ${money(tot, 'EUR')} por pessoa se fizer todas</span></div>${as.length ? table([{ h: 'Atração', f: p => `<b>${esc(p.name)}</b><br><span class="small mut">${esc(p.desc)}</span>` }, { h: 'Ingresso pp', n: 1, f: p => +p.cost ? money(p.cost, p.cur) : 'grátis' }, { h: 'Casal', n: 1, f: p => +p.cost ? money(p.cost * T(), p.cur) : '—' }, { h: 'Reserva', f: p => p.book ? '<b>obrigatória</b>' : '—' }, { h: 'Fecha', f: p => (p.closed || []).map(i => WD[i]).join(', ') || '—' }, { h: 'Chuva', f: p => p.indoor ? 'coberto' : 'ao ar livre' }, { h: 'No roteiro', f: p => { const a = S.activities.find(x => x.place === p.id); return a ? `<a href="#roteiro" data-act="goday" data-d="${a.date}">${esc(fmtS(a.date))} ${esc(a.start)}</a>` : `<button class="btn sm ghost" data-act="toact" data-id="${esc(p.id)}">Adicionar</button>`; } }, { h: 'Links', f: p => `${link(p.url, 'oficial ↗')}${p.lat != null ? ` <a href="${esc(gmaps([p.lat, p.lon]))}" target="_blank" rel="noopener">mapa ↗</a>` : ''}` }, { h: '', f: p => `<button class="btn sm" data-act="edit-place" data-id="${esc(p.id)}">Editar</button>` }], as) : empty('Sem atrações cadastradas.')}</div>`; }).join('');
}

/* ---------- dicas ---------- */
function pDicas() {
  const cs = [...new Set(S.tips.map(t => t.country))];
  return head('Guia de dicas', 'Entrada na Europa, dinheiro, segurança, comida e costumes. Edite e acrescente as suas.', `<button class="btn pri" data-act="new-tip">+ Dica</button>`)
    + `<div class="g2">${cs.map(c => `<div class="card"><h2>${esc(c)}</h2>${S.tips.filter(t => t.country === c).map(t => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="pill">${esc(t.cat)}</span><p style="margin:6px 0">${esc(t.text)}</p><button class="btn sm ghost" data-act="edit-tip" data-id="${esc(t.id)}">Editar</button> <button class="btn sm ghost" data-act="del-tip" data-id="${esc(t.id)}">Excluir</button></div>`).join('')}</div>`).join('')}</div><p class="est sec">Regras de entrada mudam: confirme no site oficial da União Europeia e do Itamaraty antes de viajar.</p>`;
}

/* ---------- checklist ---------- */
function pChecklist() {
  const cats = [...new Set(S.checklist.map(c => c.cat))]; const done = S.checklist.filter(c => c.done).length;
  return head('Checklist e documentos', `${done} de ${S.checklist.length} itens concluídos.`, `<button class="btn pri" data-act="new-chk">+ Item</button>`)
    + `<div class="bar" style="height:14px;margin-bottom:16px"><span style="width:${S.checklist.length ? done / S.checklist.length * 100 : 0}%;background:var(--green)"></span></div><div class="g2">`
    + cats.map(c => `<div class="card"><h2>${esc(c)}</h2>${S.checklist.filter(x => x.cat === c).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')).map(x => { const late = !x.done && x.due && x.due < today(); return `<div class="chk${x.done ? ' done' : ''}"><input type="checkbox" data-act="chk" data-id="${esc(x.id)}"${x.done ? ' checked' : ''} aria-label="Concluído"><span class="tx" style="flex:1">${esc(x.text)}${x.due ? `<br><span class="small ${late ? '' : 'mut'}" style="${late ? 'color:var(--bad);font-weight:700' : ''}">${late ? 'atrasado · ' : ''}até ${esc(fmtD(x.due))}</span>` : ''}${x.notes ? `<br><span class="est">${esc(x.notes)}</span>` : ''}</span><button class="btn sm ghost" data-act="edit-chk" data-id="${esc(x.id)}">Editar</button></div>`; }).join('')}</div>`).join('') + '</div>';
}

/* ---------- reservas ---------- */
function pReservas() {
  const cats = [...new Set(S.links.map(l => l.cat))];
  const conf = S.expenses.filter(e => ['reservado', 'pago'].includes(e.status));
  return head('Reservas e links importantes', 'Códigos de reserva, comprovantes e sites oficiais num só lugar.', `<button class="btn pri" data-act="new-link">+ Link ou reserva</button>`)
    + `<div class="card"><h2>Reservas confirmadas na planilha</h2>${conf.length ? table([{ h: 'Item', f: e => esc(e.name) }, { h: 'Data', f: e => esc(fmtS(e.date)) }, { h: 'Valor', n: 1, f: e => brl(prevB(e)) }, { h: 'Status', f: e => pill(e.status) }, { h: 'Comprovante', f: e => link(e.url) || '<span class="mut">—</span>' }], conf) : '<p class="mut">Nenhuma despesa reservada ou paga ainda. Mude o status na planilha de gastos.</p>'}</div>`
    + `<div class="g2 sec">${cats.map(c => `<div class="card"><h2>${esc(c || 'Outros')}</h2>${S.links.filter(l => l.cat === c).map(l => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row" style="justify-content:space-between">${safeUrl(l.url) ? `<a href="${esc(l.url)}" target="_blank" rel="noopener" class="b">${esc(l.title)} ↗</a>` : `<b>${esc(l.title)}</b>`}${l.status !== 'referência' ? pill(l.status) : ''}</div>${l.code ? `<div class="small">Código: <b>${esc(l.code)}</b> <button class="btn sm ghost" data-act="copy" data-t="${esc(l.code)}">Copiar</button></div>` : ''}${l.date ? `<div class="small mut">${esc(fmtD(l.date))}</div>` : ''}${l.notes ? `<div class="est">${esc(l.notes)}</div>` : ''}<button class="btn sm ghost" data-act="edit-link" data-id="${esc(l.id)}">Editar</button> <button class="btn sm ghost" data-act="del-link" data-id="${esc(l.id)}">Excluir</button></div>`).join('')}</div>`).join('')}</div>`;
}

/* ---------- configurações ---------- */
function pConfig() {
  const st = S.settings;
  const F = (k, l, t = 'text', w = '') => `<label class="f ${w}">${l}<input name="${k}" type="${t === 'number' ? 'text' : t}"${t === 'number' ? ' inputmode="decimal"' : ''} value="${esc(st[k] ?? '')}"></label>`;
  return head('Configurações da viagem', 'Perfil, datas, orçamento, viajantes, cidades e câmbio. Tudo recalcula a partir daqui.', '')
    + `<form class="card" id="setForm"><h2>Perfil da viagem</h2><div class="fgrid">${F('name', 'Nome da viagem')}${F('origin', 'Origem')}${F('airports', 'Aeroportos de saída')}${F('start', 'Data de ida', 'date')}${F('end', 'Data de volta', 'date')}${F('travelers', 'Viajantes', 'number')}${F('travelersNote', 'Quem viaja')}${F('budget', 'Orçamento total (R$)', 'number')}${F('saved', 'Já guardado (R$)', 'number')}<label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="flexible" style="width:22px;min-height:22px"${st.flexible ? ' checked' : ''}> Datas flexíveis</label>${F('style', 'Estilo', 'text', 'w')}${F('lodging', 'Preferência de hospedagem', 'text', 'w')}${F('food', 'Preferência de alimentação', 'text', 'w')}${F('priorities', 'Prioridades', 'text', 'w')}</div>
      <h3>Câmbio (quanto vale 1 unidade em R$)</h3><div class="fgrid">${CURS.filter(c => c !== 'BRL').map(c => `<label class="f">${c}<input name="rate_${c}" inputmode="decimal" value="${esc(st.rates?.[c] ?? '')}"></label>`).join('')}${F('rateNote', 'Nota sobre o câmbio', 'text', 'w')}</div>
      <button class="btn pri" type="submit">Salvar configurações</button></form>`
    + `<div class="card sec"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Cidades e ordem da viagem</h2><button class="btn" data-act="new-city">+ Cidade</button></div>${table([{ h: 'Cidade', f: c => `<i class="dot" style="background:${esc(c.color)}"></i><b>${esc(c.name)}</b>` }, { h: 'País', f: c => esc(c.country) }, { h: 'Chegada', f: c => esc(fmtD(c.arrive)) }, { h: 'Saída', f: c => esc(fmtD(c.depart)) }, { h: 'Noites', n: 1, f: c => nights(c) }, { h: 'Coordenadas', f: c => `<span class="small">${esc(c.lat)}, ${esc(c.lon)}</span>` }, { h: '', f: c => `<button class="btn sm" data-act="edit-city" data-id="${esc(c.id)}">Editar</button> <button class="btn sm ghost" data-act="del-city" data-id="${esc(c.id)}">Excluir</button>` }], sortedCities())}<p class="small mut">Coordenadas: no Google Maps, clique com o botão direito no local e copie os números.</p></div>`
    + `<div class="card sec"><h2>Dados e backup</h2><p class="small">${MODE === 'db' ? 'Os dados ficam salvos com esta página e aparecem para quem você compartilhar com permissão de edição (por exemplo, quem viaja com você).' : 'Modo local: os dados ficam só neste navegador. Exporte um backup com frequência.'}</p><div class="row"><button class="btn" data-act="backup">Baixar backup (.json)</button><button class="btn" data-act="restore">Importar backup</button><button class="btn" data-act="csv">Exportar despesas (CSV)</button><button class="btn" data-act="xlsx">Exportar tudo (Excel)</button><button class="btn ghost" data-act="reseed">Restaurar planejamento inicial</button></div></div>`;
}

/* ===================== roteamento e render ===================== */
const PAGES = { visao: pVisao, roteiro: pRoteiro, mapa: pMapa, orcamento: pOrcamento, transportes: pTransportes, hospedagem: pHospedagem, gastronomia: pGastronomia, passeios: pPasseios, dicas: pDicas, checklist: pChecklist, reservas: pReservas, config: pConfig };
const route = () => { const h = location.hash.slice(1); return PAGES[h] ? h : 'visao'; };
function render() {
  if (!S) return; const r = route();
  $('#nav').innerHTML = NAV.map(([k, l]) => `<li><a href="#${k}"${k === r ? ' aria-current="page"' : ''}><i></i>${l}</a></li>`).join('');
  $('#navTrip').textContent = `${sortedCities().map(c => c.name).join(' · ')}`;
  const empt = MODE === 'db' && !S.cities.length && !S.expenses.length && !S.activities.length;
  POST.length = 0; const sy = scrollY;
  $('#main').innerHTML = (empt ? `<div class="banner"><b>Nenhum dado salvo ainda.</b> Comece com o planejamento inicial (${esc(SEED.cities.map(c => c.name).join(', '))}, ${esc(fmtS(SEED.settings.start))} a ${esc(fmtS(SEED.settings.end))}/${esc(SEED.settings.end.slice(0, 4))}) e edite à vontade, ou cadastre do zero em Configurações. <button class="btn sm pri" data-act="reseed-now">Carregar planejamento inicial</button></div>` : '') + PAGES[r]();
  POST.forEach(f => { try { f(); } catch (e) { console.error(e); } }); window.scrollTo(0, sy);
}
let lastRoute = route();
addEventListener('hashchange', () => { if (route() !== lastRoute) { lastRoute = route(); render(); scrollTo(0, 0); } });

/* ===================== ações ===================== */
const fid = (sec, id) => S[sec].find(x => x.id === id);
async function dl(filename, data) {
  let c = null; try { c = await window.claude?.use?.('downloads'); } catch (e) { }
  if (c) { try { await c.save({ filename, data }); toast('Arquivo pronto.'); return; } catch (e) { if (e && e.code === 'declined') return; if (e && e.code === 'rate_limited') { toast('Aguarde um instante e tente de novo.'); return; } } }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); toast('Download iniciado (se nada aconteceu, abra a página no navegador).'); } catch (e) { toast('Download indisponível nesta visualização.'); }
}
function expRows() { return S.expenses.map(e => ({ 'Despesa': e.name, 'Categoria': e.cat, 'País': countryOf(e.city), 'Cidade': e.city ? cityName(e.city) : 'Geral', 'Data prevista': e.date, 'Vencimento': e.due, 'Valor estimado': +e.est || 0, 'Valor pago': e.paid ?? '', 'Moeda': e.cur, 'Taxa': rateOf(e), 'Base': e.base, 'Total R$ (previsto)': Math.round(prevB(e) * 100) / 100, 'Por pessoa R$': Math.round(prevB(e) / T() * 100) / 100, 'Status': e.status, 'Pagamento': e.pay, 'Link': e.url, 'Observações': e.notes })); }
function toCSV(rows) { if (!rows.length) return ''; const ks = Object.keys(rows[0]); const q = v => { v = typeof v === 'number' ? String(v).replace('.', ',') : String(v ?? ''); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return '﻿' + [ks.join(';')].concat(rows.map(r => ks.map(k => q(r[k])).join(';'))).join('\r\n'); }
function loadXLSX() { return new Promise((res, rej) => { if (window.XLSX) return res(); const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
async function exportXLSX() {
  try { await loadXLSX(); } catch (e) { toast('Não foi possível carregar o gerador de Excel. Use o CSV.'); return; }
  const wb = XLSX.utils.book_new(); const F = fin();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expRows()), 'Despesas');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ Indicador: 'Orçamento', Valor: F.budget }, { Indicador: 'Total previsto', Valor: F.prev }, { Indicador: 'Reservado/pago', Valor: F.committed }, { Indicador: 'Pago', Valor: F.paid }, { Indicador: 'Pendente', Valor: F.pending }, { Indicador: 'Saldo disponível', Valor: F.saldo }, { Indicador: 'Custo médio diário', Valor: F.daily }, { Indicador: 'Custo por pessoa', Valor: F.perPerson }].concat(sumBy(S.expenses, e => e.cat).map(([k, v]) => ({ Indicador: 'Categoria: ' + k, Valor: Math.round(v) }))).concat(sumBy(S.expenses, e => cityName(e.city)).map(([k, v]) => ({ Indicador: 'Cidade: ' + k, Valor: Math.round(v) })))), 'Resumo');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([...S.activities].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)).map(a => ({ Data: a.date, Início: a.start, Fim: tstr(tmin(a.start) + (+a.dur || 0)), Atividade: a.name, Cidade: cityName(a.city), Categoria: a.cat, Endereço: actAddr(a), 'Custo pp': +a.cost || 0, Moeda: a.cur, Status: a.status, Observações: a.notes }))), 'Roteiro');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(S.legs.map(l => ({ Origem: l.from, Destino: l.to, Data: l.date, Hora: l.time, Modalidade: l.mode, Operadora: l.op, 'Duração min': l.dur, 'Porta a porta min': legDoor(l), 'Preço pp': l.pricePP, Moeda: l.cur, 'Casal + taxas R$': Math.round(legCost(l)), Escolhida: l.chosen ? 'sim' : '', Status: l.status, Link: l.url }))), 'Transportes');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(S.checklist.map(c => ({ Item: c.text, Categoria: c.cat, Prazo: c.due, Concluído: c.done ? 'sim' : 'não' }))), 'Checklist');
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }); dl('eurotrip-planner.xlsx', new Uint8Array(out));
}
function seedAll() { const s = clone(SEED); SECS.forEach(k => { S[k] = s[k]; save(k); }); render(); toast('Planejamento inicial carregado.'); }

const ACT = {
  'new-exp': () => crud('expenses', null, 'Nova despesa'), 'edit-exp': el => crud('expenses', el.dataset.id, 'Editar despesa'),
  'dup-exp': el => mutate('expenses', () => { const o = clone(fid('expenses', el.dataset.id)); o.id = uid('e'); o.name += ' (cópia)'; o.src = ''; S.expenses.splice(S.expenses.indexOf(fid('expenses', el.dataset.id)) + 1, 0, o); }, 'Despesa duplicada.'),
  'del-exp': el => mutate('expenses', () => { S.expenses = S.expenses.filter(x => x.id !== el.dataset.id); }, 'Despesa excluída.'),
  'clear-f': () => { Object.keys(UI.exp).forEach(k => UI.exp[k] = ''); render(); },
  'new-act': () => crud('activities', null, 'Nova atividade'), 'edit-act': el => crud('activities', el.dataset.id, 'Editar atividade'),
  'dup-act': el => mutate('activities', () => { const o = clone(fid('activities', el.dataset.id)); o.id = uid('a'); o.start = tstr(tmin(o.start) + (+o.dur || 0)); S.activities.push(o); }, 'Atividade duplicada.'),
  'del-act': el => mutate('activities', () => { S.activities = S.activities.filter(x => x.id !== el.dataset.id); }, 'Atividade removida.'),
  'mv': el => { const ids = dayActs(UI.day).map(a => a.id), i = ids.indexOf(el.dataset.id), j = i + (+el.dataset.dir); if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; reorder(ids, 'Ordem alterada e horários recalculados.'); },
  'recalc': () => reorder(dayActs(UI.day).map(a => a.id), 'Horários recalculados com os deslocamentos.'),
  'suggest': () => suggest(),
  'addsug': el => { const p = place(el.dataset.id), list = dayActs(UI.day), last = list[list.length - 1]; const a = { id: uid('a'), date: UI.day, start: '09:00', dur: p.type === 'atracao' ? 90 : 60, name: p.name, cat: p.type === 'atracao' ? 'Atração' : 'Alimentação', city: p.city, place: p.id, addr: '', cost: +p.cost || 0, cur: p.cur || 'EUR', mode: '', status: 'planejado', url: p.url || '', rain: '', notes: '' }; if (last) { const h = hop(last, a); a.start = tstr(Math.ceil((tmin(last.start) + (+last.dur || 0) + (h ? h.min : 10)) / 5) * 5); } mutate('activities', () => S.activities.push(a), `${p.name} adicionado às ${a.start}.`); },
  'act2exp': el => { const a = fid('activities', el.dataset.id); mutate('expenses', () => S.expenses.push({ id: uid('e'), name: a.name, cat: a.cat === 'Alimentação' ? 'Alimentação' : a.cat === 'Transporte' ? 'Transporte público' : a.cat === 'Experiência' || a.cat === 'Passeio' ? 'Passeios e experiências' : 'Ingressos e atrações', city: a.city === 'br' ? '' : a.city, date: a.date, due: '', est: +a.cost || 0, paid: null, cur: a.cur, rate: null, base: 'pessoa', status: 'planejado', pay: '', url: a.url, notes: 'Lançado a partir do roteiro.', src: 'act:' + a.id }), 'Custo lançado na planilha.'); },
  'rv': el => { UI.rv = el.dataset.v; render(); }, 'day': el => { UI.day = el.dataset.d; render(); },
  'goday': (el, ev) => { ev.preventDefault(); UI.day = el.dataset.d; UI.rv = 'agenda'; if (route() !== 'roteiro') { lastRoute = 'roteiro'; location.hash = 'roteiro'; } render(); scrollTo(0, 0); },
  'mapmode': el => { UI.map = el.dataset.v; UI.mapDay = ''; UI.mapF = {}; if (route() !== 'mapa') { lastRoute = 'mapa'; location.hash = 'mapa'; } render(); },
  'new-leg': () => crud('legs', null, 'Novo trecho'), 'edit-leg': el => crud('legs', el.dataset.id, 'Editar trecho'),
  'del-leg': el => mutate('legs', () => { S.legs = S.legs.filter(x => x.id !== el.dataset.id); }, 'Trecho excluído.'),
  'choose-leg': el => { const l = fid('legs', el.dataset.id); mutate('legs', () => S.legs.forEach(x => { if (x.from === l.from && x.to === l.to) x.chosen = x.id === l.id; }), `Escolhido: ${l.mode}. Atualize a despesa na planilha se necessário.`); },
  'leg2exp': el => { const l = fid('legs', el.dataset.id); const c = S.cities.find(x => x.name === l.to) || S.cities.find(x => x.name === l.from); mutate('expenses', () => S.expenses.push({ id: uid('e'), name: `${l.mode} ${l.from} → ${l.to}`, cat: l.cur === 'BRL' && l.mode === 'avião' ? 'Passagens aéreas internacionais' : 'Transporte entre cidades', city: c ? c.id : '', date: l.date, due: '', est: (+l.pricePP || 0) + (+l.extras || 0) / T(), paid: null, cur: l.cur, rate: null, base: 'pessoa', status: l.status, pay: '', url: l.url, notes: 'Lançado a partir de Transportes.', src: 'leg:' + l.id }), 'Trecho lançado na planilha.'); },
  'new-hotel': el => openForm('places', Object.assign(BLANK.places(), { type: 'hospedagem', city: el.dataset.city || S.cities[0]?.id }), o => mutate('places', () => S.places.push(o), 'Hospedagem adicionada.'), 'Nova hospedagem'),
  'hotel2exp': el => { const h = place(el.dataset.id); const c = city(h.city); const n = h.checkin && h.checkout ? Math.max(1, diffDays(h.checkin, h.checkout)) : nights(c); mutate('expenses', () => S.expenses.push({ id: uid('e'), name: `Hospedagem ${cityName(h.city)} (${n} noites)`, cat: 'Hospedagem', city: h.city, date: h.checkin, due: '', est: (+h.nightly || 0) * n, paid: null, cur: h.cur, rate: null, base: 'casal', status: h.status, pay: '', url: h.url, notes: h.name, src: 'place:' + h.id }), 'Hospedagem lançada na planilha.'); },
  'edit-place': el => crud('places', el.dataset.id, 'Editar local'), 'del-place': el => mutate('places', () => { S.places = S.places.filter(x => x.id !== el.dataset.id); }, 'Local excluído.'),
  'new-food': () => openForm('places', Object.assign(BLANK.places(), { type: 'restaurante', city: UI.food.city || S.cities[0]?.id }), o => mutate('places', () => S.places.push(o), 'Lugar adicionado.'), 'Novo lugar para comer'),
  'new-attr': () => openForm('places', Object.assign(BLANK.places(), { type: 'atracao' }), o => mutate('places', () => S.places.push(o), 'Atração adicionada.'), 'Nova atração'),
  'toact': el => { const p = place(el.dataset.id); const c = city(p.city); const d = c ? c.arrive : S.settings.start; openForm('activities', Object.assign(BLANK.activities(), { id: '', name: p.name, date: d, city: p.city, place: p.id, cat: p.type === 'atracao' ? 'Atração' : 'Alimentação', cost: +p.cost || 0, cur: p.cur, url: p.url, dur: p.type === 'atracao' ? 90 : 60 }), o => { o.id = uid('a'); mutate('activities', () => S.activities.push(o), 'Adicionado ao roteiro.'); }, 'Adicionar ao roteiro'); },
  'new-tip': () => crud('tips', null, 'Nova dica'), 'edit-tip': el => crud('tips', el.dataset.id, 'Editar dica'), 'del-tip': el => mutate('tips', () => { S.tips = S.tips.filter(x => x.id !== el.dataset.id); }, 'Dica excluída.'),
  'new-chk': () => crud('checklist', null, 'Novo item'), 'edit-chk': el => crud('checklist', el.dataset.id, 'Editar item'),
  'chk': el => { const c = fid('checklist', el.dataset.id); mutate('checklist', () => { c.done = el.checked; }); },
  'new-link': () => crud('links', null, 'Novo link ou reserva'), 'edit-link': el => crud('links', el.dataset.id, 'Editar'), 'del-link': el => mutate('links', () => { S.links = S.links.filter(x => x.id !== el.dataset.id); }, 'Excluído.'),
  'copy': el => { navigator.clipboard?.writeText(el.dataset.t).then(() => toast('Copiado.'), () => toast('Não foi possível copiar.')); },
  'new-city': () => crud('cities', null, 'Nova cidade'), 'edit-city': el => crud('cities', el.dataset.id, 'Editar cidade'),
  'del-city': el => ask('Excluir esta cidade? Atividades e despesas ligadas a ela ficam sem cidade.', 'Excluir', () => mutate('cities', () => { S.cities = S.cities.filter(x => x.id !== el.dataset.id); }, 'Cidade excluída.')),
  'csv': () => dl('eurotrip-despesas.csv', toCSV(expRows())), 'xlsx': () => exportXLSX(),
  'backup': () => dl('eurotrip-backup.json', JSON.stringify(S, null, 1)),
  'restore': () => $('#fileIn').click(),
  'reseed': () => ask('Substituir todos os dados pelo planejamento inicial? Faça um backup antes.', 'Substituir', seedAll),
  'reseed-now': () => seedAll()
};
document.addEventListener('click', ev => { const el = ev.target.closest('[data-act]'); if (!el || (el.tagName === 'INPUT' && el.type === 'checkbox' && el.dataset.act !== 'chk')) return; if (el.tagName === 'SELECT') return; const f = ACT[el.dataset.act]; if (f) { if (el.tagName !== 'INPUT') ev.preventDefault(); f(el, ev); } });
document.addEventListener('input', ev => { const el = ev.target; if (el.dataset.f && el.tagName === 'INPUT' && el.type !== 'date') { const [a, b] = el.dataset.f.split('.'); UI[a][b] = el.value; clearTimeout(window.__fT); window.__fT = setTimeout(() => { const pos = el.selectionStart; render(); const n = document.querySelector(`[data-f="${el.dataset.f}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { } } }, 250); } });
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.dataset.f && (el.tagName === 'SELECT' || el.type === 'date')) { const [a, b] = el.dataset.f.split('.'); UI[a][b] = el.value; render(); return; }
  if (el.dataset.inl) { const e = fid('expenses', el.dataset.id); const v = el.dataset.inl === 'paid' ? num(el.value) : el.value; mutate('expenses', () => { e[el.dataset.inl] = v; if (el.dataset.inl === 'paid' && v != null && e.status !== 'pago' && e.status !== 'reservado') e.status = 'pago'; }, 'Despesa atualizada.'); return; }
  if (el.dataset.inlAct) { const a = fid('activities', el.dataset.id); mutate('activities', () => { a.status = el.value; }); return; }
  if (el.dataset.set) { mutate('settings', () => { S.settings[el.dataset.set] = num(el.value) || 0; }); return; }
  if (el.dataset.mapf) { UI.mapF[el.dataset.mapf] = el.checked; render(); return; }
  if (el.dataset.actChange === 'mapday') { UI.mapDay = el.value; render(); return; }
  if (el.id === 'fileIn' && el.files[0]) { el.files[0].text().then(t => { let o; try { o = JSON.parse(t); } catch (e) { toast('Arquivo inválido.'); return; } if (!o || !o.settings || !Array.isArray(o.expenses)) { toast('Este arquivo não é um backup do EuroTrip Planner.'); return; } ask('Importar este backup e substituir os dados atuais?', 'Importar', () => { SECS.forEach(k => { if (o[k] !== undefined) { S[k] = o[k]; save(k); } }); render(); toast('Backup importado.'); }); }); el.value = ''; }
});
document.addEventListener('submit', ev => { if (ev.target.id !== 'setForm') return; ev.preventDefault(); const fd = new FormData(ev.target); mutate('settings', () => { const s = S.settings; ['name', 'origin', 'airports', 'start', 'end', 'travelersNote', 'style', 'lodging', 'food', 'priorities', 'rateNote'].forEach(k => s[k] = fd.get(k) || ''); s.travelers = Math.max(1, Math.round(num(fd.get('travelers')) || 2)); s.budget = num(fd.get('budget')) || 0; s.saved = num(fd.get('saved')) || 0; s.flexible = fd.has('flexible'); s.rates = s.rates || { BRL: 1 }; CURS.filter(c => c !== 'BRL').forEach(c => { const v = num(fd.get('rate_' + c)); if (v) s.rates[c] = v; }); }, 'Configurações salvas.'); });

boot();
}
