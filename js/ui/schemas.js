/**
 * Definição dos formulários de cada seção e dos valores padrão de um item novo.
 *
 * Tipos de campo:
 *   text, date, time, url, color, textarea — inputs comuns
 *   number   — texto com teclado numérico; convertido com parseNumber()
 *   select   — usa `options` (strings ou pares [valor, rótulo])
 *   city     — cidades da viagem + "Geral (sem cidade)"
 *   cityb    — cidades da viagem + "Brasil (origem)"
 *   place    — lugares cadastrados, agrupados por cidade
 *   check    — caixa de seleção (booleano)
 *   days     — dias da semana (array de 0–6)
 */
import {
  EXPENSE_CATEGORIES, EXPENSE_STATUSES, ACTIVITY_CATEGORIES, ACTIVITY_STATUSES, TRANSPORT_MODES,
  PLACE_TYPES, CURRENCIES, CHECKLIST_CATEGORIES, LINK_STATUSES,
} from '../config/constants.js';
import { trip, ui } from '../state/store.js';
import { cityIdOnDate } from '../model/trip.js';

const field = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
const required = { required: true };
const choices = options => ({ options });

const PLACE_TYPE_OPTIONS = Object.entries(PLACE_TYPES).map(([key, t]) => [key, t.label]);

export const FORM_SCHEMAS = {
  expenses: [
    field('name', 'Nome da despesa', 'text', required),
    field('cat', 'Categoria', 'select', choices(EXPENSE_CATEGORIES)),
    field('city', 'Cidade', 'city'),
    field('date', 'Data prevista', 'date'),
    field('due', 'Vencimento', 'date'),
    field('est', 'Valor estimado', 'number'),
    field('paid', 'Valor efetivamente pago', 'number'),
    field('cur', 'Moeda original', 'select', choices(CURRENCIES)),
    field('rate', 'Taxa de conversão (vazio = padrão)', 'number'),
    field('base', 'O valor é', 'select', choices([['casal', 'para o casal (total)'], ['pessoa', 'por pessoa']])),
    field('status', 'Status', 'select', choices(EXPENSE_STATUSES)),
    field('pay', 'Forma de pagamento'),
    field('url', 'Link de referência / comprovante', 'url'),
    field('notes', 'Observações', 'textarea'),
  ],
  activities: [
    field('name', 'Atividade', 'text', required),
    field('date', 'Data', 'date'),
    field('start', 'Início', 'time'),
    field('dur', 'Duração (min)', 'number'),
    field('cat', 'Categoria', 'select', choices(ACTIVITY_CATEGORIES)),
    field('city', 'Cidade', 'cityb'),
    field('place', 'Local cadastrado', 'place'),
    field('addr', 'Endereço (se não houver local)'),
    field('cost', 'Custo por pessoa', 'number'),
    field('cur', 'Moeda', 'select', choices(CURRENCIES)),
    field('mode', 'Meio de transporte recomendado (vazio = automático)'),
    field('status', 'Status', 'select', choices(ACTIVITY_STATUSES)),
    field('url', 'Link de reserva/ingresso', 'url'),
    field('rain', 'Alternativa para chuva'),
    field('notes', 'Observações', 'textarea'),
  ],
  legs: [
    field('from', 'Origem', 'text', required),
    field('to', 'Destino', 'text', required),
    field('date', 'Data', 'date'),
    field('time', 'Horário', 'time'),
    field('mode', 'Modalidade', 'select', choices(TRANSPORT_MODES)),
    field('op', 'Empresa operadora'),
    field('board', 'Local de embarque'),
    field('alight', 'Local de desembarque'),
    field('dur', 'Duração (min)', 'number'),
    field('access', 'Tempo até o terminal (min)', 'number'),
    field('advance', 'Antecedência recomendada (min)', 'number'),
    field('pricePP', 'Preço por pessoa', 'number'),
    field('cur', 'Moeda', 'select', choices(CURRENCIES)),
    field('extras', 'Taxas adicionais (casal)', 'number'),
    field('bag', 'Bagagem permitida'),
    field('conns', 'Conexões', 'number'),
    field('url', 'Link para consulta/compra', 'url'),
    field('status', 'Status da reserva', 'select', choices(EXPENSE_STATUSES)),
    field('chosen', 'Opção escolhida para o roteiro', 'check'),
    field('notes', 'Observações', 'textarea'),
  ],
  places: [
    field('name', 'Nome', 'text', required),
    field('type', 'Tipo', 'select', choices(PLACE_TYPE_OPTIONS)),
    field('city', 'Cidade', 'cityb'),
    field('addr', 'Endereço'),
    field('lat', 'Latitude', 'number'),
    field('lon', 'Longitude', 'number'),
    field('cuisine', 'Tipo de culinária'),
    field('dish', 'Prato recomendado'),
    field('price', 'Faixa de preço', 'select', choices(['', '€', '€€', '€€€'])),
    field('cost', 'Custo médio por pessoa', 'number'),
    field('cur', 'Moeda', 'select', choices(CURRENCIES)),
    field('hours', 'Horário de funcionamento (verificado)'),
    field('closed', 'Fecha nos dias', 'days'),
    field('book', 'Exige reserva/ingresso com horário', 'check'),
    field('indoor', 'Coberto (bom para chuva)', 'check'),
    field('tags', 'Situações (separe por vírgula)'),
    field('rating', 'Avaliação'),
    field('src', 'Fonte da informação'),
    field('nightly', 'Diária (hospedagem, casal)', 'number'),
    field('checkin', 'Check-in', 'date'),
    field('checkout', 'Check-out', 'date'),
    field('status', 'Status', 'select', choices(EXPENSE_STATUSES)),
    field('url', 'Link oficial / reserva', 'url'),
    field('desc', 'Descrição', 'textarea'),
  ],
  checklist: [
    field('text', 'Item', 'text', required),
    field('cat', 'Categoria', 'select', choices(CHECKLIST_CATEGORIES)),
    field('due', 'Prazo', 'date'),
    field('done', 'Concluído', 'check'),
    field('notes', 'Observações', 'textarea'),
  ],
  links: [
    field('title', 'Título', 'text', required),
    field('cat', 'Categoria'),
    field('url', 'Link', 'url'),
    field('code', 'Código da reserva'),
    field('date', 'Data', 'date'),
    field('status', 'Status', 'select', choices(LINK_STATUSES)),
    field('notes', 'Observações', 'textarea'),
  ],
  tips: [
    field('country', 'País'),
    field('cat', 'Tema'),
    field('text', 'Dica', 'textarea', required),
  ],
  cities: [
    field('name', 'Cidade', 'text', required),
    field('country', 'País', 'text', required),
    field('arrive', 'Chegada', 'date'),
    field('depart', 'Saída', 'date'),
    field('lat', 'Latitude', 'number'),
    field('lon', 'Longitude', 'number'),
    field('color', 'Cor da linha', 'color'),
    field('cur', 'Moeda local', 'select', choices(CURRENCIES)),
  ],
};

/** Valores iniciais de um item novo em cada seção. */
export const NEW_ITEM = {
  expenses: () => ({
    name: '', cat: 'Despesas extras', city: '', date: '', due: '', est: 0, paid: null, cur: 'EUR', rate: null,
    base: 'casal', status: 'planejado', pay: '', url: '', notes: '', src: '',
  }),
  activities: () => {
    const date = ui.day || trip.settings.start;
    return {
      name: '', date, start: '09:00', dur: 60, cat: 'Atração', city: cityIdOnDate(date), place: '', addr: '',
      cost: 0, cur: 'EUR', mode: '', status: 'planejado', url: '', rain: '', notes: '',
    };
  },
  legs: () => ({
    from: '', to: '', date: '', time: '', mode: 'trem', op: '', board: '', alight: '', dur: 0, access: 0, advance: 0,
    pricePP: 0, cur: 'EUR', extras: 0, bag: '', conns: 0, url: '', status: 'cotado', chosen: false, notes: '',
  }),
  places: () => ({
    name: '', type: 'restaurante', city: trip.cities[0]?.id || '', addr: '', lat: null, lon: null, cuisine: '',
    dish: '', price: '', cost: 0, cur: 'EUR', hours: '', closed: [], book: false, indoor: false, tags: '',
    rating: '', src: '', nightly: null, checkin: '', checkout: '', status: 'planejado', url: '', desc: '',
  }),
  checklist: () => ({ text: '', cat: 'Outros', due: '', done: false, notes: '' }),
  links: () => ({ title: '', cat: '', url: '', code: '', date: '', status: 'referência', notes: '' }),
  tips: () => ({ country: 'Geral', cat: '', text: '' }),
  cities: () => ({
    name: '', country: '', arrive: trip.settings.start, depart: trip.settings.end, lat: null, lon: null,
    // <input type=color> exige hex; cidades conhecidas usam os tokens --city-* e ignoram este valor.
    color: '#9a9187', cur: 'EUR',
  }),
};
