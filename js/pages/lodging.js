/** Página "Hospedagem": uma seção por cidade com as hospedagens cadastradas. */
import { esc } from '../lib/util.js';
import { formatDateLong, formatDateShort } from '../lib/dates.js';
import { formatBRL, formatMoney } from '../lib/format.js';
import { mapsSearchUrl } from '../lib/geo.js';
import { trip } from '../state/store.js';
import { travelers, toBRL, sortedCities, colorOfCity, cityNights, lodgingNights, placesIn, hasExpenseFrom } from '../model/trip.js';
import { pageHeader, cardHeader, cityCardOpen, statusPill, userLink, externalLink, emptyState } from '../ui/components.js';

function lodgingBlock(h) {
  const nights = lodgingNights(h);
  const total = (+h.nightly || 0) * nights;
  const inBudget = hasExpenseFrom('place:' + h.id);
  const id = esc(h.id);

  const price = h.nightly
    ? `${formatMoney(h.nightly, h.cur)}/noite × ${nights} = <b>${formatMoney(total, h.cur)}</b> (${formatBRL(toBRL(total, h.cur))}) <span class="est">estimativa</span>`
    : 'Diária não informada';
  const budgetButton = !inBudget && h.nightly
    ? `<button class="btn sm ghost" data-act="hotel2exp" data-id="${id}">Lançar no orçamento</button>`
    : (inBudget ? '<span class="small mut">já está no orçamento</span>' : '');

  return `<div style="margin-top:12px"><div class="row" style="justify-content:space-between"><h3>${esc(h.name)}</h3>${statusPill(h.status)}</div>`
    + `<p class="small">${esc(h.addr || '')} ${esc(h.desc || '')}</p>`
    + `<p>${price}${h.rating ? ` · nota ${esc(h.rating)}` : ''}</p>`
    + `<p class="small mut">Check-in ${esc(formatDateShort(h.checkin) || '—')} · check-out ${esc(formatDateShort(h.checkout) || '—')}</p>`
    + `<div class="row">${externalLink(mapsSearchUrl(h.lat != null ? [h.lat, h.lon] : null, h.addr || h.name), 'Mapa', 'btn sm ghost')}${userLink(h.url, 'reserva ↗')}<button class="btn sm" data-act="edit-place" data-id="${id}">Editar</button>${budgetButton}<button class="btn sm ghost" data-act="del-place" data-id="${id}">Excluir</button></div></div>`;
}

/** Links de busca já preenchidos com cidade, datas e número de hóspedes. */
function searchLinks(city) {
  const name = encodeURIComponent(city.name);
  const booking = `https://www.booking.com/searchresults.html?ss=${name}&checkin=${city.arrive}&checkout=${city.depart}&group_adults=${travelers()}`;
  const airbnb = `https://www.airbnb.com.br/s/${name}/homes?checkin=${city.arrive}&checkout=${city.depart}&adults=${travelers()}`;
  return `<p class="small mut" style="margin-top:10px">Procurar: ${userLink(booking, 'Booking ↗')} · ${userLink(airbnb, 'Airbnb ↗')}</p>`;
}

function cityCard(city) {
  const lodgings = placesIn(city.id, 'hospedagem');
  const body = lodgings.length
    ? lodgings.map(lodgingBlock).join('')
    : emptyState('Sem hospedagem cadastrada.', `<button class="btn" data-act="new-hotel" data-city="${esc(city.id)}">Adicionar</button>`);
  return cityCardOpen(colorOfCity(city))
    + cardHeader(city.name, `<span class="small mut">${esc(formatDateLong(city.arrive))} → ${esc(formatDateLong(city.depart))} · ${cityNights(city)} noites</span>`)
    + body
    + searchLinks(city)
    + '</div>';
}

export function lodgingPage() {
  return pageHeader('Hospedagem', 'Uma hospedagem por cidade, com diária, noites e status. Use "Lançar no orçamento" para levar o custo à planilha.', `<button class="btn pri" data-act="new-hotel">+ Hospedagem</button>`)
    + sortedCities().map(cityCard).join('')
    + `<div class="card sec"><h2>O que priorizar</h2><p>${esc(trip.settings.lodging)}. Prefira cancelamento grátis até fechar datas, nota alta em limpeza e segurança, e no máximo 10 minutos a pé do metrô.</p></div>`;
}
