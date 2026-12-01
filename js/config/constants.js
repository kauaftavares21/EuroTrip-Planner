/**
 * Listas fixas e tabelas de referência usadas em todo o app.
 * Nada aqui depende do estado da viagem.
 */

/** Seções de dados persistidas (cada uma vira um documento separado no banco). */
export const SECTIONS = ['settings', 'cities', 'expenses', 'activities', 'legs', 'places', 'checklist', 'links', 'tips', 'dishes'];

/** Chave usada no localStorage no modo local. */
export const LOCAL_STORAGE_KEY = 'eurotrip:v2';
export const LEGACY_LOCAL_STORAGE_KEY = 'eurotrip:v1';

/** Id especial de "cidade" para o país de origem. */
export const ORIGIN_CITY_ID = 'br';

/** Fator aplicado à distância em linha reta para estimar a distância real percorrida. */
export const ROAD_FACTOR = 1.3;

/* ---------- Despesas ---------- */

export const EXPENSE_CATEGORIES = [
  'Passagens aéreas internacionais', 'Hospedagem', 'Transporte entre cidades', 'Transporte público',
  'Traslados de aeroportos', 'Táxis e aplicativos de transporte', 'Alimentação', 'Cafeterias e lanches', 'Supermercados',
  'Ingressos e atrações', 'Passeios e experiências', 'Seguro viagem', 'Internet e chip internacional',
  'Taxas de bagagem', 'Compras e lembranças', 'Documentação', 'Taxas bancárias e câmbio',
  'Despesas extras', 'Reserva de emergência',
];

/** Categorias que variam conforme o cenário (econômico / intermediário / confortável). */
export const VARIABLE_EXPENSE_CATEGORIES = [
  'Hospedagem', 'Alimentação', 'Cafeterias e lanches', 'Passeios e experiências',
  'Compras e lembranças', 'Táxis e aplicativos de transporte', 'Despesas extras',
];

export const FOOD_EXPENSE_CATEGORIES = ['Alimentação', 'Cafeterias e lanches', 'Supermercados'];

export const EXPENSE_STATUSES = ['planejado', 'cotado', 'reservado', 'pago', 'cancelado', 'reembolsado'];
export const INACTIVE_STATUSES = ['cancelado', 'reembolsado'];
export const COMMITTED_STATUSES = ['reservado', 'pago'];

/** Multiplicadores dos cenários de orçamento aplicados às categorias variáveis. */
export const BUDGET_SCENARIOS = { 'econômico': 0.85, 'intermediário': 1, 'confortável': 1.3 };

/* ---------- Roteiro ---------- */

export const ACTIVITY_STATUSES = ['planejado', 'confirmado', 'realizado', 'cancelado'];
export const ACTIVITY_CATEGORIES = ['Alimentação', 'Atração', 'Museu', 'Passeio', 'Experiência', 'Transporte', 'Hospedagem', 'Descanso', 'Compras'];
/* Cores de categoria: tokens --cat-* de assets/styles.css (nunca as cores das cidades). */
export const ACTIVITY_COLORS = {
  'Alimentação': 'var(--cat-magenta)',
  'Atração': 'var(--cat-slate)',
  'Museu': 'var(--cat-khaki)',
  'Passeio': 'var(--cat-brown)',
  'Experiência': 'var(--cat-rose)',
  'Transporte': 'var(--cat-ink)',
  'Hospedagem': 'var(--cat-ink)',
  'Descanso': 'var(--cat-stone)',
  'Compras': 'var(--cat-sand)',
};
/** Categorias com cor clara: texto escuro por cima. */
export const LIGHT_ACTIVITY_CATEGORIES = ['Experiência', 'Descanso', 'Compras'];
export const DEFAULT_ACTIVITY_COLOR = 'var(--cat-stone)';

/** Visualizações da página de roteiro. */
export const ITINERARY_VIEWS = [
  ['agenda', 'Agenda diária'],
  ['lista', 'Lista'],
  ['timeline', 'Linha do tempo'],
  ['calendario', 'Calendário'],
  ['cidade', 'Por cidade'],
];

/* ---------- Transporte ---------- */

export const TRANSPORT_MODES = ['avião', 'trem', 'ônibus', 'carro', 'barco', 'transporte público', 'a pé'];

/** Pesos da pontuação "melhor equilíbrio" entre opções de um mesmo trecho. */
export const LEG_SCORE_WEIGHTS = { cost: 0.55, time: 0.35, connections: 0.1 };

/* ---------- Lugares ---------- */

/** Tipos de lugar: rótulo, cor e símbolo usado no mapa. */
export const PLACE_TYPES = {
  hospedagem: { label: 'Hospedagem', color: 'var(--cat-ink)', shape: 'square' },
  restaurante: { label: 'Restaurante', color: 'var(--cat-magenta)', shape: 'circle' },
  cafeteria: { label: 'Cafeteria', color: 'var(--cat-brown)', shape: 'circle' },
  padaria: { label: 'Padaria', color: 'var(--cat-sand)', shape: 'circle' },
  mercado: { label: 'Mercado', color: 'var(--cat-khaki)', shape: 'circle' },
  supermercado: { label: 'Supermercado', color: 'var(--cat-khaki)', shape: 'circle' },
  'comida-de-rua': { label: 'Comida de rua', color: 'var(--cat-rose)', shape: 'circle' },
  atracao: { label: 'Atração', color: 'var(--cat-slate)', shape: 'diamond' },
  estacao: { label: 'Estação', color: 'var(--cat-khaki)', shape: 'triangle' },
  aeroporto: { label: 'Aeroporto', color: 'var(--cat-stone)', shape: 'triangle' },
  encontro: { label: 'Ponto de encontro', color: 'var(--cat-magenta)', shape: 'star' },
};

export const FOOD_PLACE_TYPES = ['restaurante', 'cafeteria', 'padaria', 'mercado', 'supermercado', 'comida-de-rua'];

/** Tipos de lugar exibidos por padrão no mapa geral (as atrações começam desligadas). */
export const OVERVIEW_MAP_PLACE_TYPES = ['aeroporto', 'estacao', 'hospedagem', 'atracao'];

export const FOOD_SITUATIONS = ['café da manhã', 'almoço barato', 'jantar típico', 'refeição rápida', 'lanche', 'supermercado', 'experiência especial'];

/* ---------- Outros ---------- */

export const CURRENCIES = ['EUR', 'BRL', 'USD', 'GBP', 'CHF'];
export const CHECKLIST_CATEGORIES = ['Documentos', 'Planejamento', 'Reservas', 'Saúde', 'Dinheiro', 'Tecnologia', 'Bagagem', 'Outros'];
export const LINK_STATUSES = ['referência', 'reservado', 'pago', 'cancelado'];

export const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
export const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Paleta dos gráficos (rosca, séries). */
export const CHART_PALETTE = ['var(--cat-slate)', 'var(--cat-magenta)', 'var(--cat-sand)', 'var(--cat-khaki)', 'var(--cat-brown)', 'var(--cat-rose)', 'var(--cat-stone)'];

/**
 * Cor de cada cidade: token --city-* de assets/styles.css, escolhido pelo nome
 * (sem acento, minúsculo, sem "(retorno)"). Essas cores representam somente cidades.
 */
export const CITY_COLOR_TOKENS = {
  madrid: 'var(--city-madrid)',
  barcelona: 'var(--city-barcelona)',
  paris: 'var(--city-paris)',
  roma: 'var(--city-roma)',
};
export const OTHER_CITY_COLOR = 'var(--city-other)';

/** Nome do país em português → nome usado no arquivo de geometria (inglês). */
export const COUNTRY_NAMES_EN = {
  Portugal: 'Portugal', Espanha: 'Spain', 'Itália': 'Italy', 'França': 'France', Alemanha: 'Germany',
  Holanda: 'Netherlands', 'Países Baixos': 'Netherlands', 'Bélgica': 'Belgium', 'Suíça': 'Switzerland',
  'Áustria': 'Austria', 'Reino Unido': 'United Kingdom', Irlanda: 'Ireland', 'Grécia': 'Greece',
  'Croácia': 'Croatia', 'Tchéquia': 'Czechia', 'República Tcheca': 'Czechia', Hungria: 'Hungary',
  'Polônia': 'Poland', Dinamarca: 'Denmark', 'Suécia': 'Sweden', Noruega: 'Norway', 'Finlândia': 'Finland',
  'Islândia': 'Iceland', 'Eslovênia': 'Slovenia', 'Eslováquia': 'Slovakia', Luxemburgo: 'Luxembourg',
  Malta: 'Malta', 'Mônaco': 'Monaco', Vaticano: 'Vatican', Turquia: 'Turkey', Montenegro: 'Montenegro',
  'Albânia': 'Albania', 'Romênia': 'Romania', 'Bulgária': 'Bulgaria', 'Sérvia': 'Serbia',
  'Estônia': 'Estonia', 'Letônia': 'Latvia', 'Lituânia': 'Lithuania',
};

/** Itens do menu lateral: [rota, rótulo]. A ordem define a ordem no menu. */
export const NAV_ITEMS = [
  ['visao', 'Visão geral'],
  ['roteiro', 'Roteiro e cronograma'],
  ['mapa', 'Mapa da viagem'],
  ['orcamento', 'Orçamento e gastos'],
  ['transportes', 'Transportes'],
  ['hospedagem', 'Hospedagem'],
  ['gastronomia', 'Gastronomia local'],
  ['passeios', 'Passeios e atrações'],
  ['dicas', 'Guia de dicas'],
  ['checklist', 'Checklist e documentos'],
  ['reservas', 'Reservas e links'],
  ['config', 'Configurações'],
];
