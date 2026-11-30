# EuroTrip Planner

Aplicação estática para planejar uma viagem: roteiro, orçamento, mapa, transportes, hospedagem, gastronomia, checklist e reservas. Feita com HTML, CSS e JavaScript (módulos ES), sem etapa de build.

## Executar localmente

O navegador precisa carregar os módulos por HTTP; abrir `index.html` diretamente com `file://` não funciona. Com Node.js instalado, execute na raiz do repositório:

```bash
npx serve .
```

Sem configuração do Supabase, os dados são salvos no `localStorage` daquele navegador. Esse modo não sincroniza dispositivos ou usuários.

## Publicar na Vercel ou Netlify

Conecte o repositório GitHub à plataforma e use a raiz do projeto (`.`). Como o app é estático, não há comando de instalação nem de build. Configure a pasta publicada como `.` ou como a raiz do repositório. Depois do deploy, a plataforma fornecerá o endereço público.

O deploy, sozinho, não torna os dados compartilhados. Para sincronizar a viagem entre vocês, configure o Supabase seguindo a seção abaixo.

## Roteiro inicial

O planejamento padrão é exportado por `data/seed.js` e organizado em `data/seed-15d.js`, com datas de 26/03/2027 a 09/04/2027. O roteiro considera Madrid (2 noites), Barcelona (2), Paris (4), Roma (5) e Madrid (1 noite antes do voo de volta). Bruxelas e Nápoles aparecem como bate-voltas, sem noites adicionais. O catálogo reutilizável de lugares fica em `data/seed-library.js`.

Horários e custos são estimativas editáveis, não reservas nem cotações. A previsão do tempo não está conectada a um serviço meteorológico. Lugares sem coordenadas usam links de busca no Google Maps; distâncias e tempos locais aparecem apenas quando os dados disponíveis permitem estimá-los.

Em **Configurações**, alterar a data de ida desloca as datas das atividades, cidades, trechos, hospedagens, despesas e checklist. A data de volta acompanha a mudança para preservar os 15 dias.

O app usa a chave local `eurotrip:v2`. Se encontrar uma versão anterior dos dados ou a rota antiga com Lucerna, Milão, Veneza e Florença, arquiva uma cópia local com o sufixo `:backup:AAAA-MM-DD` e carrega o roteiro padrão atualizado. Preferências pessoais, como viajantes, orçamento e câmbio, são mantidas. A cópia arquivada permanece no armazenamento local do navegador.

## Compartilhar dados com Supabase

O Supabase é opcional. A integração usa autenticação por link enviado por e-mail, uma viagem compartilhada e políticas RLS para permitir acesso apenas aos usuários cadastrados como membros daquela viagem. Os dois viajantes precisam entrar com suas próprias contas de e-mail; o link de acesso ao site, por si só, não concede acesso aos dados.

1. Crie um projeto Supabase e execute [`supabase/schema.sql`](supabase/schema.sql) no SQL Editor.
2. No Supabase, copie a URL do projeto e a chave **publishable**. Gere um UUID para a viagem, por exemplo com `select gen_random_uuid();` no SQL Editor.
3. Preencha `url`, `publishableKey` e `tripId` em [`js/config/supabase.js`](js/config/supabase.js). Como este projeto não tem etapa de build, as variáveis cadastradas apenas no painel da Vercel ou Netlify não são injetadas automaticamente no JavaScript. A chave publishable pode estar no frontend; nunca coloque uma chave `secret` ou `service_role` no navegador.
4. Publique ou atualize o site e adicione o domínio de produção em **Supabase > Authentication > URL Configuration > Redirect URLs**.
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
index.html            estrutura da página
assets/styles.css     estilos
data/seed.js          fonte oficial do planejamento inicial
data/seed-15d.js      roteiro demonstrativo de 15 dias
data/seed-library.js  catálogo reutilizável de lugares
data/europe.json      geometria dos países para o mapa
js/main.js            entrada da aplicação
js/config/            constantes e configuração pública do Supabase
js/state/             estado, persistência local e integração Supabase
js/model/             cálculos de viagem, finanças e alertas
js/pages/             páginas da aplicação
js/actions/           ações dos formulários e botões
supabase/schema.sql   tabelas, permissões e políticas RLS
```
