# EuroTrip Planner

Painel de planejamento de viagem (roteiro, orçamento, mapa, transportes, hospedagem,
gastronomia, checklist e reservas). HTML + CSS + JavaScript puro, sem etapa de build.

## Como rodar

O app usa módulos ES e carrega `data/europe.json`, então precisa ser servido por HTTP
(abrir o `index.html` direto pelo `file://` não funciona):

```bash
npx serve .
```

Sem o runtime `window.claude`, os dados ficam no `localStorage` do navegador (modo local).
Com ele, cada seção é sincronizada em `trip/<seção>` no banco da página (modo db).

## Estrutura

```
index.html            esqueleto da página
assets/styles.css     estilos, organizados por seção
data/seed.js          planejamento inicial (exporta SEED)
data/europe.json      geometria dos países (TopoJSON) para o mapa
js/
  main.js             ponto de entrada: liga tudo e carrega os dados
  events.js           delegação de eventos (data-act, data-f, data-inl…)
  config/constants.js listas fixas: categorias, status, cores, menu
  lib/                utilidades sem regra de negócio
    util.js           $, esc, safeUrl, clone, uid, parseNumber
    dates.js          datas ISO e horários HH:MM
    format.js         R$, moedas, durações, distâncias
    geo.js            distância (haversine) e links do Google Maps
  state/
    store.js          trip (dados), ui (estado de tela), session (modo)
    persistence.js    carregar/salvar: localStorage ou banco sincronizado
    mutations.js      mutate() — altera, salva, re-renderiza e oferece "Desfazer"
  model/              cálculos (só leitura)
    trip.js           cidades, lugares, atividades, deslocamentos, trechos
    finance.js        estimado, pago, previsto, resumo financeiro, cenários
    insights.js       alertas, dicas de economia, progresso do planejamento
  ui/
    render.js         rotas (#hash), render() e afterRender()
    components.js     pequenos geradores de HTML (tabela, KPI, links…)
    charts.js         barras, rosca e linhas
    schemas.js        campos dos formulários e valores de um item novo
    forms.js          formulário genérico e diálogo de confirmação
    toast.js          aviso com "Desfazer"
    stack-tables.js   rótulos das tabelas no layout de celular
  pages/              uma página por arquivo; cada uma devolve uma string HTML
  actions/
    index.js          o que cada botão (data-act) faz
    itinerary.js      reordenar atividades e criar atividade a partir de lugar
    data-io.js        CSV, Excel, backup e planejamento inicial
```

### Fluxo

1. `main.js` chama `loadTrip()`, que preenche `trip` e chama `render()`.
2. `render()` escolhe a página pelo `location.hash` e insere o HTML em `#main`.
3. Cliques em elementos com `data-act="x"` chamam `ACTIONS.x` (em `actions/index.js`).
4. Toda alteração de dados passa por `mutate(seção, fn, mensagem)`, que salva e re-renderiza.

### Adicionando uma página

1. Crie `js/pages/minha-pagina.js` exportando uma função que devolve HTML.
2. Registre em `js/pages/index.js` e no menu (`NAV_ITEMS` em `config/constants.js`).
