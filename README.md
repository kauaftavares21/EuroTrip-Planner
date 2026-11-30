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
data/seed-15d.js      planejamento inicial de 15 dias (exporta SEED)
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


## Roteiro inicial de 15 dias

O planejamento inicial fica em `data/seed-15d.js` e usa as datas demonstrativas de 26/03/2027 a 09/04/2027. A distribuicao e: Madrid (2 noites), Barcelona (2), Paris (4), Roma (5) e Madrid (1 noite antes do voo de volta). Bruxelas e Napoles aparecem como bate-voltas sem hospedagem adicional.

Os horarios e custos iniciais sao estimativas editaveis, nao reservas nem cotacoes. A previsao do tempo nao esta conectada. Lugares sem coordenadas abrem uma busca no Google Maps; distancias e tempos locais so aparecem quando os dados permitem uma estimativa.

Em Configuracoes, alterar a data de ida desloca datas de atividades, cidades, trechos, hospedagens, despesas e checklist. A data de volta e calculada para preservar os 15 dias.

A primeira inicializacao apos esta atualizacao usa a chave local `eurotrip:v2`. Se houver dados `eurotrip:v1`, uma copia e arquivada em outra chave local com sufixo `:backup:AAAA-MM-DD`; preferencias de viajantes, orcamento e cambio sao mantidas. Os dados anteriores continuam disponiveis no armazenamento local do navegador e podem ser exportados antes de limpar o armazenamento.

## Hospedagem e persistencia

O projeto pode ser publicado como site estatico na Vercel com preset `Other`, raiz `./` e sem comandos de build/instalacao. O modo de persistencia atual usa `localStorage`, separado por navegador. O acesso compartilhado entre contas ainda requer configurar um banco remoto e autenticacao; publicar o site, por si so, nao sincroniza os dados entre pessoas.


## Supabase compartilhado (opcional)

O adaptador de banco e login por link de e-mail ficam em `js/state/supabase.js`. Sem configuracao, a aplicacao continua em modo demonstracao/localStorage. Para ativar o armazenamento privado compartilhado:

1. Crie um projeto Supabase e execute `supabase/schema.sql` no SQL Editor.
2. Copie a URL do projeto, a chave **publishable** e gere um UUID para a viagem (por exemplo, com `select gen_random_uuid();`).
3. Configure `url`, `publishableKey` e `tripId` em `js/config/supabase.js`. Essa e uma configuracao de frontend estatico; as variaveis da tela da Vercel nao sao injetadas automaticamente no JavaScript sem uma etapa de build. A chave publishable e publica e so pode ser usada com as politicas RLS do SQL aplicadas. Nunca use uma chave `secret` ou `service_role` no navegador.
4. Publique o site e adicione o dominio Vercel em Supabase > Authentication > URL Configuration > Redirect URLs.
5. Abra o site e solicite um magic link para cada e-mail do casal. Depois que as duas contas aparecerem em Authentication > Users, copie os respectivos UUIDs e adicione as duas associacoes com o mesmo UUID de viagem no SQL Editor:

```sql
insert into public.trip_members (trip_id, user_id, role) values
  ('UUID-DA-VIAGEM', 'UUID-DO-PRIMEIRO-USUARIO', 'owner'),
  ('UUID-DA-VIAGEM', 'UUID-DO-SEGUNDO-USUARIO', 'member');
```

6. Recarregue o site em cada navegador. O primeiro membro inicializa as secoes vazias com o roteiro demonstrativo; ambos passam a ler e editar a mesma viagem. As politicas RLS limitam o acesso a quem estiver em `trip_members` para aquele UUID.

O projeto usa magic links, tabela JSONB por secao e Realtime do Supabase. Se as credenciais estiverem parcialmente preenchidas ou o Supabase falhar, o app mostra um erro em vez de gravar silenciosamente como se estivesse sincronizado. Para uso local, deixe os tres campos vazios.
