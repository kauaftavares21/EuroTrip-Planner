/**
 * Carregamento e gravação dos dados.
 *
 * Dois modos:
 * - **db**: quando a página roda com o runtime `window.claude` e o recurso `db` está
 *   disponível. Cada seção é um documento `trip/<seção>` sincronizado em tempo real.
 * - **local**: fallback em `localStorage`, só neste navegador.
 */
import { SECTIONS, LOCAL_STORAGE_KEY } from '../config/constants.js';
import { $, clone, uid } from '../lib/util.js';
import { trip, session, SEED, blankTrip, replaceTrip } from './store.js';

const SAVE_DEBOUNCE_MS = 500;
const RETRY_DELAY_MS = 800;
const CONNECT_TIMEOUT_MS = 10000;

/** Identifica as gravações feitas por esta aba, para ignorar o próprio eco. */
const CLIENT_ID = uid('c');

let db = null;
const loaded = {};
const writing = {};
const dirty = {};
const saveTimers = {};

export function setSyncStatus(text) {
  $('#sync').textContent = text;
}

/* ---------------- gravação ---------------- */

function saveLocal() {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trip));
  } catch (e) { /* armazenamento indisponível ou cheio */ }
}

/** Agenda a gravação de uma seção (com debounce no modo db). */
export function save(section) {
  if (session.mode === 'local') {
    saveLocal();
    setSyncStatus('Salvo neste navegador');
    return;
  }
  if (!session.canWrite) return;
  clearTimeout(saveTimers[section]);
  saveTimers[section] = setTimeout(() => flush(section), SAVE_DEBOUNCE_MS);
}

async function flush(section) {
  // Se já há uma gravação em andamento, marca para regravar ao terminar.
  if (writing[section]) {
    dirty[section] = true;
    return;
  }
  writing[section] = true;
  dirty[section] = false;
  setSyncStatus('Salvando…');
  try {
    await db.doc('trip/' + section).set({ v: trip[section], at: Date.now(), by: CLIENT_ID });
    setSyncStatus('Tudo salvo · sincronizado');
  } catch (e) {
    if (e && e.code === 'invalid_argument') {
      session.canWrite = false;
      setSyncStatus('Somente leitura: sem permissão para editar');
    } else if (e && e.code === 'quota_exceeded') {
      setSyncStatus('Armazenamento cheio — exporte um backup');
    } else {
      setSyncStatus('Falha ao salvar — tentando de novo');
      dirty[section] = true;
    }
  }
  writing[section] = false;
  if (dirty[section]) setTimeout(() => flush(section), RETRY_DELAY_MS);
}

/* ---------------- carregamento ---------------- */

function getRuntime() {
  try {
    return window.claude && typeof window.claude.use === 'function' ? window.claude : null;
  } catch (e) {
    return null;
  }
}

function loadLocal() {
  let stored = null;
  try {
    stored = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY));
  } catch (e) { /* JSON inválido ou storage bloqueado */ }
  replaceTrip(stored && stored.settings ? Object.assign(blankTrip(), stored) : clone(SEED));
}

async function checkWritePermission(runtime) {
  try {
    const user = await runtime.use('user');
    if (user && user.can && (await user.can('data.write')) === false) session.canWrite = false;
  } catch (e) { /* sem informação de usuário: assume que pode escrever */ }
}

/**
 * Escuta cada seção no banco. `onData` é chamado sempre que todas as seções
 * já carregaram e alguma mudou por ação de outra pessoa/aba.
 */
function subscribeSections(onData) {
  let first = true;
  const timeout = setTimeout(() => {
    setSyncStatus('Não foi possível alcançar os dados ainda — o que aparece pode estar desatualizado.');
  }, CONNECT_TIMEOUT_MS);

  for (const section of SECTIONS) {
    db.doc('trip/' + section).onSnapshot(
      snap => {
        if (snap.metadata && snap.metadata.hasPendingWrites) return;
        const doc = snap.exists ? snap.data() : null;

        // Eco da nossa própria gravação: o estado local já está atualizado.
        if (doc && doc.by === CLIENT_ID) {
          loaded[section] = true;
          return;
        }

        if (doc && doc.v != null) trip[section] = clone(doc.v);
        else if (section === 'settings') trip.settings = clone(SEED.settings);
        loaded[section] = loaded[section] || (snap.metadata && !snap.metadata.fromCache) || !!doc;

        if (Object.keys(loaded).length === SECTIONS.length) {
          if (first) {
            clearTimeout(timeout);
            first = false;
          }
          setSyncStatus(session.canWrite ? 'Tudo salvo · sincronizado' : 'Somente leitura');
          onData();
        }
      },
      () => {
        clearTimeout(timeout);
        setSyncStatus('Conexão com os dados encerrada — recarregue a página');
      },
    );
  }
}

/**
 * Inicializa os dados.
 * @param {{ onReady: () => void, onRemoteChange: () => void }} handlers
 */
export async function loadTrip({ onReady, onRemoteChange }) {
  const runtime = getRuntime();
  if (runtime) {
    try {
      db = await runtime.use('db');
    } catch (e) {
      db = null;
    }
  }

  if (!db) {
    session.mode = 'local';
    loadLocal();
    setSyncStatus('Modo local: dados salvos só neste navegador. Exporte um backup em Configurações.');
    onReady();
    return;
  }

  session.mode = 'db';
  replaceTrip(blankTrip());
  await checkWritePermission(runtime);
  subscribeSections(onRemoteChange);
}
