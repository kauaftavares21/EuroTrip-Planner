/**
 * Ponto de entrada do EuroTrip Planner.
 *
 * Estrutura:
 *   config/    listas fixas e constantes
 *   lib/       utilidades genéricas (datas, formatação, geografia)
 *   state/     dados da viagem, persistência e alterações (mutate + desfazer)
 *   model/     cálculos e consultas sobre os dados (finanças, roteiro, alertas)
 *   ui/        render/rotas, componentes HTML, gráficos, formulários, avisos
 *   pages/     uma função por página, que devolve o HTML
 *   actions/   o que cada botão faz (data-act), importação/exportação
 *   events.js  liga os eventos do documento às ações
 */
import { loadTrip } from './state/persistence.js';
import { render, scheduleRender, watchRoute } from './ui/render.js';
import { watchStackTables } from './ui/stack-tables.js';
import { loadCountryShapes } from './pages/map.js';
import { bindEvents } from './events.js';

watchStackTables();
loadCountryShapes();
watchRoute();
bindEvents();
loadTrip({ onReady: render, onRemoteChange: scheduleRender });
