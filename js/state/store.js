/**
 * Estado central do app.
 *
 * - `trip`: os dados da viagem (uma propriedade por seção de SECTIONS). É sempre o
 *   mesmo objeto; as seções são substituídas/alteradas dentro dele.
 * - `session`: como os dados estão sendo persistidos nesta aba.
 * - `ui`: estado só de tela (filtros, aba ativa, dia selecionado…), não é salvo.
 */
import { SECTIONS } from '../config/constants.js';
import { SEED } from '../../data/seed-15d.js';
import { clone } from '../lib/util.js';

export { SEED };

export const trip = {};

export const session = {
  /** 'local' (localStorage) ou 'db' (banco compartilhado da página). */
  mode: 'local',
  canWrite: true,
  provider: 'local',
};

export const ui = {
  /** Filtros da planilha de despesas. */
  expenseFilter: { q: '', cat: '', city: '', country: '', status: '', from: '', to: '' },
  /** Filtros da lista de atividades. */
  activityFilter: { city: '', cat: '', status: '', q: '' },
  /** Filtros da página de gastronomia. */
  foodFilter: { city: '', sit: '' },
  /** Visualização ativa do roteiro (ver ITINERARY_VIEWS). */
  itineraryView: 'agenda',
  /** Dia selecionado na agenda (ISO). */
  day: '',
  /** Mapa: 'geral' ou id de cidade. */
  map: 'geral',
  /** Mapa: tipo de lugar → visível? */
  mapFilter: {},
  /** Mapa da cidade: dia cuja rota é desenhada. */
  mapDay: '',
};

/**
 * Os filtros são referenciados no HTML como `data-f="grupo.campo"`.
 * Este mapa liga o nome curto do grupo ao objeto de filtros.
 */
export const FILTER_GROUPS = {
  exp: ui.expenseFilter,
  act: ui.activityFilter,
  food: ui.foodFilter,
};

/** Estrutura vazia com as configurações padrão do seed. */
export function blankTrip() {
  const data = {};
  for (const key of SECTIONS) data[key] = key === 'settings' ? clone(SEED.settings) : [];
  return data;
}

/** Substitui todo o conteúdo de `trip` mantendo a mesma referência. */
export function replaceTrip(data) {
  for (const key of Object.keys(trip)) delete trip[key];
  Object.assign(trip, data);
}
