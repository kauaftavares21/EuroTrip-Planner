# EuroTrip Planner

Aplicação estática para planejar uma viagem: roteiro, orçamento, mapa, transportes, hospedagem, gastronomia, checklist e reservas. Feita com HTML, CSS e JavaScript (módulos ES), sem etapa de build.

**Em produção:** <https://eurotrip-planner-ten.vercel.app/> (Vercel).

## Executar localmente

O navegador precisa carregar os módulos por HTTP; abrir `index.html` diretamente com `file://` não funciona. Com Node.js instalado, execute na raiz do repositório:

```bash
npx serve .
```

Depois abra o endereço indicado no terminal (normalmente `http://localhost:3000`). Qualquer servidor estático serve, por exemplo `python -m http.server`.

Sem configuração do Supabase, os dados são salvos no `localStorage` daquele navegador. Esse modo não sincroniza dispositivos ou usuários.

## Seções do app

A navegação usa o hash da URL (por exemplo `#roteiro`); o registro das páginas fica em [`js/pages/index.js`](js/pages/index.js).

| Rota | Seção |
| --- | --- |
| `#visao` | Painel com rota, indicadores, alertas e gráficos |
| `#destinos` | Cada cidade em fotos: o que ver e o que comer |
| `#roteiro` | Atividades dia a dia |
| `#mapa` | Mapa da Europa com cidades e trechos (d3 + TopoJSON) |
| `#orcamento` | Orçamento, despesas previstas e realizadas, câmbio e gráficos |
| `#transportes` | Trechos entre cidades |
| `#hospedagem` | Hospedagens por cidade |
| `#gastronomia` | Pratos e restaurantes |
| `#passeios` | Atrações e passeios |
| `#dicas` | Dicas gerais |
| `#checklist` | Tarefas antes e durante a viagem |
| `#reservas` | Reservas e confirmações |
| `#config` | Viajantes, datas, orçamento, câmbio, importação e exportação |

## Importar e exportar dados

Em **Configurações** é possível (CSV e Excel também aparecem em **Orçamento**):

- exportar as despesas em CSV (`eurotrip-despesas.csv`);
- exportar a viagem em Excel (`eurotrip-planner.xlsx`, com abas de despesas, resumo, roteiro, transportes e checklist). A biblioteca SheetJS é carregada só no momento da exportação;
- salvar um backup completo em JSON (`eurotrip-backup.json`) e importá-lo depois. A importação valida o arquivo e pede confirmação antes de substituir os dados;
- substituir tudo pelo planejamento inicial (com confirmação; faça um backup antes).

O backup JSON é a forma recomendada de levar os dados de um navegador para outro quando o Supabase não está configurado.

## Publicar na Vercel ou Netlify

Conecte o repositório GitHub à plataforma e use a raiz do projeto (`.`). Como o app é estático, não há comando de instalação nem de build. Configure a pasta publicada como `.` ou como a raiz do repositório. Depois do deploy, a plataforma fornecerá o endereço público. A versão atual está publicada na Vercel em <https://eurotrip-planner-ten.vercel.app/>, e cada push na branch `main` gera um novo deploy (comportamento padrão da Vercel para repositórios conectados).

O deploy, sozinho, não torna os dados compartilhados. Para sincronizar a viagem entre vocês, configure o Supabase seguindo a seção abaixo.

## Roteiro inicial

O planejamento padrão é exportado por `data/seed.js` e organizado em `data/seed-15d.js`, com datas de 26/03/2027 a 09/04/2027. O roteiro considera Madrid (2 noites), Barcelona (2), Paris (4), Roma (5) e Madrid (1 noite antes do voo de volta). Bruxelas e Nápoles aparecem como bate-voltas, sem noites adicionais. O catálogo reutilizável de lugares fica em `data/seed-library.js`.

Horários e custos são estimativas editáveis, não reservas nem cotações. A previsão do tempo não está conectada a um serviço meteorológico. Lugares sem coordenadas usam links de busca no Google Maps; distâncias e tempos locais aparecem apenas quando os dados disponíveis permitem estimá-los.

Em **Configurações**, alterar a data de ida desloca as datas das atividades, cidades, trechos, hospedagens, despesas e checklist. A data de volta acompanha a mudança para preservar os 15 dias.

O app usa a chave local `eurotrip:v2`. Se encontrar uma versão anterior dos dados ou a rota antiga com Lucerna, Milão, Veneza e Florença, arquiva uma cópia local com o sufixo `:backup:AAAA-MM-DD` e carrega o roteiro padrão atualizado. Preferências pessoais, como viajantes, orçamento e câmbio, são mantidas. A cópia arquivada permanece no armazenamento local do navegador.

## Fotos

As fotos de cidades, atrações e pratos vêm do Wikimedia Commons (licenças livres) e são carregadas direto de `upload.wikimedia.org`. Os caminhos ficam em [`js/config/media.js`](js/config/media.js); a associação é feita pelo nome, sem acento e em minúsculas, então uma nova cidade ganha foto automaticamente se estiver cadastrada ali. Se uma imagem não carregar, o bloco mostra apenas a cor e a legenda.

## Dependências externas

Não há `package.json`. Tudo o que o app usa além do próprio código é carregado por CDN em tempo de execução:

- d3 7 e topojson-client 3 (mapa), em `index.html`;
- fontes Fraunces e Instrument Sans (Google Fonts);
- SheetJS, só ao exportar para Excel;
- `@supabase/supabase-js` 2 via esm.sh, só quando o Supabase está configurado.

Por isso o app precisa de internet para o mapa, as fotos e as fontes, mesmo no modo local.

## Compartilhar dados com Supabase

O Supabase é opcional. A integração usa autenticação por link enviado por e-mail, uma viagem compartilhada e políticas RLS para permitir acesso apenas aos usuários cadastrados como membros daquela viagem. Os dois viajantes precisam entrar com suas próprias contas de e-mail; o link de acesso ao site, por si só, não concede acesso aos dados.

1. Crie um projeto Supabase e execute [`supabase/schema.sql`](supabase/schema.sql) no SQL Editor.
2. No Supabase, copie a URL do projeto (`https://<projeto>.supabase.co`) e a chave **publishable** (começa com `sb_publishable_`). Gere um UUID para a viagem, por exemplo com `select gen_random_uuid();` no SQL Editor.
3. Preencha `url`, `publishableKey` e `tripId` em [`js/config/supabase.js`](js/config/supabase.js). Como este projeto não tem etapa de build, as variáveis cadastradas apenas no painel da Vercel ou Netlify não são injetadas automaticamente no JavaScript. A chave publishable pode estar no frontend; nunca coloque uma chave `secret` ou `service_role` no navegador.
4. Publique ou atualize o site e adicione o domínio de produção (`https://eurotrip-planner-ten.vercel.app`) em **Supabase > Authentication > URL Configuration > Redirect URLs**.
5. Abra o site e solicite um link de acesso para cada e-mail. Depois que as duas contas aparecerem em **Authentication > Users**, copie os UUIDs dos usuários e cadastre ambos como membros da viagem no SQL Editor:

   ```sql
   insert into public.trip_members (trip_id, user_id, role) values
     ('UUID-DA-VIAGEM', 'UUID-DO-PRIMEIRO-USUARIO', 'owner'),
     ('UUID-DA-VIAGEM', 'UUID-DO-SEGUNDO-USUARIO', 'member');
   ```

6. Cada pessoa abre o site e entra pelo link enviado ao próprio e-mail. O primeiro membro inicializa as seções compartilhadas com o roteiro demonstrativo; depois disso, ambos podem visualizar e editar a mesma viagem.

O adaptador está em `js/state/supabase.js`. Os dados são armazenados em seções JSONB e as atualizações usam Realtime. Se a configuração estiver incompleta ou o Supabase falhar, a aplicação mostra um erro em vez de indicar que uma gravação local foi sincronizada. Para voltar ao modo local, deixe os três campos vazios em `js/config/supabase.js`.

## Estrutura do projeto

```text
index.html            estrutura da página e scripts por CDN
assets/styles.css     estilos
data/seed.js          fonte oficial do planejamento inicial
data/seed-15d.js      roteiro demonstrativo de 15 dias
data/seed-library.js  catálogo reutilizável de lugares
data/europe.json      geometria dos países para o mapa (TopoJSON)
js/main.js            entrada da aplicação
js/events.js          delegação de eventos de clique e formulários
js/config/            constantes, fotos (media.js) e configuração pública do Supabase
js/state/             estado, persistência local e integração Supabase
js/model/             cálculos de viagem, finanças e alertas
js/pages/             páginas da aplicação (uma por seção)
js/actions/           ações dos formulários e botões, importação e exportação
js/ui/                renderização, componentes, formulários, gráficos, fotos e avisos
js/lib/               utilitários de datas, formatação e geografia
supabase/schema.sql   tabelas, permissões e políticas RLS
```

Os arquivos `europe.json` e `styles.css` na raiz não são usados pelo app (ele carrega `data/europe.json` e `assets/styles.css`) e podem ser removidos.
