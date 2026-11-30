/* Optional Supabase Auth + shared trip store for static hosting. */
import { SUPABASE_CONFIG } from '../config/supabase.js';
import { SECTIONS } from '../config/constants.js';
import { clone, $ } from '../lib/util.js';
import { trip, session, SEED, blankTrip, replaceTrip } from './store.js';

let client = null;
let userId = null;

const setStatus = text => {
  const status = $('#sync');
  if (status) status.textContent = text;
};

function showGate(title, message, form = '') {
  const main = $('#main');
  main.innerHTML = `<section class="card" style="max-width:560px;margin:8vh auto"><h1>${title}</h1><p>${message}</p>${form}</section>`;
}

export function showSupabaseError(message) {
  showGate('Falha ao conectar ao Supabase', 'O app nao mudou para o armazenamento local, para evitar que pareca sincronizado sem estar.',
    '<p id="supabaseError" class="alert bad"></p><p class="small mut">Confira a URL, a chave publicavel, o SQL e a conexao de rede; depois recarregue a pagina.</p>');
  $('#supabaseError').textContent = message || 'Erro de conexao.';
}

function showSignIn() {
  session.mode = 'auth';
  session.canWrite = false;
  setStatus('Entre para acessar a viagem privada.');
  showGate('Acesso privado', 'Informe seu e-mail. Enviaremos um link de acesso de uso único.',
    '<form id="supabaseLogin"><label class="f">E-mail<input name="email" type="email" autocomplete="email" required></label><button class="btn pri" type="submit">Enviar link de acesso</button><p id="authMessage" class="small mut" aria-live="polite"></p></form>');
  $('#supabaseLogin').addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.target.querySelector('button');
    const message = $('#authMessage');
    button.disabled = true;
    message.textContent = 'Enviando link...';
    const email = new FormData(event.target).get('email');
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin + window.location.pathname },
    });
    message.textContent = error ? `Nao foi possivel enviar o link: ${error.message}` : 'Confira sua caixa de entrada e abra o link neste navegador.';
    button.disabled = false;
  });
}

export async function connectSupabase({ onReady, onRemoteChange }) {
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  client = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.publishableKey);
  const { data: { session: authSession }, error: authError } = await client.auth.getSession();
  if (authError) throw authError;
  if (!authSession?.user) {
    session.provider = 'supabase';
    showSignIn();
    return;
  }

  userId = authSession.user.id;
  const { data: member, error: memberError } = await client
    .from('trip_members').select('trip_id')
    .eq('trip_id', SUPABASE_CONFIG.tripId).eq('user_id', userId).maybeSingle();
  if (memberError) throw memberError;
  if (!member) {
    session.provider = 'supabase';
    session.mode = 'auth';
    session.canWrite = false;
    setStatus('Conta sem permissao para esta viagem.');
    showGate('Acesso ainda nao liberado', 'Esta conta precisa ser adicionada como membro da viagem no Supabase.', '<button class="btn ghost" data-act="signout">Sair da conta</button>');
    return;
  }

  const { data: rows, error: readError } = await client
    .from('trip_sections').select('section,data')
    .eq('trip_id', SUPABASE_CONFIG.tripId);
  if (readError) throw readError;

  const values = blankTrip();
  const present = new Set();
  (rows || []).forEach(row => {
    if (SECTIONS.includes(row.section)) {
      values[row.section] = clone(row.data);
      present.add(row.section);
    }
  });
  for (const section of SECTIONS) {
    if (present.has(section)) continue;
    values[section] = clone(SEED[section]);
    const { error } = await client.from('trip_sections').upsert({
      trip_id: SUPABASE_CONFIG.tripId,
      section,
      data: values[section],
      updated_by: userId,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'trip_id,section' });
    if (error) throw error;
  }

  session.mode = 'db';
  session.canWrite = true;
  session.provider = 'supabase';
  replaceTrip(values);
  setStatus('Carregando viagem compartilhada...');
  onReady();

  client.channel(`trip-${SUPABASE_CONFIG.tripId}`)
    .on('postgres_changes', {
      event: '*', schema: 'public', table: 'trip_sections',
      filter: `trip_id=eq.${SUPABASE_CONFIG.tripId}`,
    }, event => {
      const row = event.new;
      if (!row?.section || !SECTIONS.includes(row.section) || row.updated_by === userId) return;
      trip[row.section] = clone(row.data);
      setStatus('Viagem compartilhada · alteracoes sincronizadas');
      onRemoteChange();
    })
    .subscribe(status => {
      if (status === 'SUBSCRIBED') setStatus('Viagem compartilhada · sincronizada');
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setStatus('Sem atualizacoes em tempo real; salvamentos continuam disponiveis.');
    });
}

export async function saveSupabaseSection(section) {
  if (!client || !userId || !SECTIONS.includes(section)) throw new Error('Supabase nao esta conectado.');
  const { error } = await client.from('trip_sections').upsert({
    trip_id: SUPABASE_CONFIG.tripId,
    section,
    data: clone(trip[section]),
    updated_by: userId,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'trip_id,section' });
  if (error) throw error;
}

export async function signOutSupabase() {
  if (!client) return;
  await client.auth.signOut();
  window.location.reload();
}

