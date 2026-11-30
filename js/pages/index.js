/** Registro das páginas: rota (hash da URL) → função que gera o HTML. */
import { overviewPage } from './overview.js';
import { destinationsPage } from './destinations.js';
import { itineraryPage } from './itinerary.js';
import { mapPage } from './map.js';
import { budgetPage } from './budget.js';
import { transportPage } from './transport.js';
import { lodgingPage } from './lodging.js';
import { foodPage } from './food.js';
import { attractionsPage } from './attractions.js';
import { tipsPage } from './tips.js';
import { checklistPage } from './checklist.js';
import { bookingsPage } from './bookings.js';
import { settingsPage } from './settings.js';

export const PAGES = {
  visao: overviewPage,
  destinos: destinationsPage,
  roteiro: itineraryPage,
  mapa: mapPage,
  orcamento: budgetPage,
  transportes: transportPage,
  hospedagem: lodgingPage,
  gastronomia: foodPage,
  passeios: attractionsPage,
  dicas: tipsPage,
  checklist: checklistPage,
  reservas: bookingsPage,
  config: settingsPage,
};
