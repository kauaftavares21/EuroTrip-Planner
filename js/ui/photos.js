/**
 * Fotos: URLs do Wikimedia Commons e componentes HTML com foto.
 * Se uma foto não carregar, o bloco mostra só a cor/legenda (classe .noimg).
 */
import { PHOTOS, CITY_MEDIA, CAPTIONS, NAME_MATCHERS, normalize } from '../config/media.js';
import { esc } from '../lib/util.js';

const BASE = 'https://upload.wikimedia.org/wikipedia/commons/';

/** Larguras de miniatura que o Commons gera de forma padrão. */
const SIZES = { s: 330, m: 500, l: 960, xl: 1280 };

/** URL da foto `key` no tamanho s/m/l/xl. */
export function photoUrl(key, size = 'l') {
  const path = PHOTOS[key];
  if (!path) return '';
  if (path.startsWith('!')) return BASE + path.slice(1);
  const file = path.split('/').pop();
  return `${BASE}thumb/${path}/${SIZES[size]}px-${file}`;
}

/** Página do arquivo no Commons (autor e licença). */
export function photoCredit(key) {
  const path = PHOTOS[key];
  if (!path) return '';
  return 'https://commons.wikimedia.org/wiki/File:' + path.split('/').pop();
}

/** Dados de mídia da cidade (ou null). */
export const cityMedia = name => CITY_MEDIA[normalize(name)] || null;

/** Chave da foto de capa de uma cidade. */
export const cityHero = name => cityMedia(name)?.hero || null;

/** Acha a foto correspondente a um texto livre (nome de atração ou prato). */
export function matchPhoto(...texts) {
  const t = normalize(texts.filter(Boolean).join(' '));
  if (!t) return null;
  const hit = NAME_MATCHERS.find(([re]) => re.test(t));
  return hit ? hit[1] : null;
}

export const caption = key => CAPTIONS[key] || ['', ''];

const ONERR = `this.closest('figure').classList.add('noimg');this.remove()`;

/** <img> com carregamento preguiçoso e fallback. */
export const img = (key, size = 'l', alt = '', eager = false) =>
  key && PHOTOS[key]
    ? `<img src="${esc(photoUrl(key, size))}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="${ONERR}">`
    : '';

const credit = key => (PHOTOS[key] ? `<a class="cr" href="${esc(photoCredit(key))}" target="_blank" rel="noopener" title="Foto: Wikimedia Commons (autor e licença)">©</a>` : '');

/**
 * Cartão de foto com legenda: usado em galerias de lugares e pratos.
 * `title`/`sub` sobrescrevem a legenda padrão.
 */
export function photoCard(key, { title, sub, size = 'm', ratio = '4/3', extra = '' } = {}) {
  const [t, s] = caption(key);
  const name = title ?? t;
  const desc = sub ?? s;
  return `<figure class="ph${key && PHOTOS[key] ? '' : ' noimg'}" style="--ar:${ratio}">${img(key, size, name)}${credit(key)}${extra}
    <figcaption><b>${esc(name)}</b>${desc ? `<span>${esc(desc)}</span>` : ''}</figcaption></figure>`;
}

/** Miniatura quadrada para tabelas e listas. */
export const thumb = (key, alt = '') =>
  key && PHOTOS[key] ? `<figure class="th">${img(key, 's', alt)}</figure>` : '';

/** Faixa de capa (foto larga com título por cima). */
export function heroBanner(key, titleHtml, subHtml = '', color = '') {
  return `<figure class="hero${key && PHOTOS[key] ? '' : ' noimg'}"${color ? ` style="--c:${esc(color)}"` : ''}>${img(key, 'xl', '', true)}${credit(key)}
    <figcaption><div>${titleHtml}</div>${subHtml ? `<p>${subHtml}</p>` : ''}</figcaption></figure>`;
}
