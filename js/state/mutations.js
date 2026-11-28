/**
 * Ponto único para alterar os dados: aplica a mudança, salva, re-renderiza
 * e (opcionalmente) oferece "Desfazer".
 */
import { clone } from '../lib/util.js';
import { trip, session } from './store.js';
import { save } from './persistence.js';
import { render } from '../ui/render.js';
import { toast } from '../ui/toast.js';

/** Última alteração que pode ser desfeita: { section, previous }. */
let undoState = null;

function undo() {
  if (!undoState) return;
  trip[undoState.section] = undoState.previous;
  save(undoState.section);
  undoState = null;
  render();
}

/**
 * Altera uma seção dos dados.
 * @param {string} section  seção de SECTIONS que será alterada
 * @param {() => void} change  função que modifica `trip[section]`
 * @param {string} [message]  se informado, mostra um aviso com "Desfazer"
 */
export function mutate(section, change, message) {
  if (session.mode === 'db' && !session.canWrite) {
    toast('Você tem acesso somente de leitura.');
    return;
  }
  const previous = clone(trip[section]);
  change();
  save(section);
  render();
  if (message) {
    undoState = { section, previous };
    toast(message, undo);
  }
}

/** Atalhos para as operações mais comuns em listas. */
export const addItem = (section, item, message) => mutate(section, () => trip[section].push(item), message);

export const removeItem = (section, id, message) =>
  mutate(section, () => { trip[section] = trip[section].filter(x => x.id !== id); }, message);

export const findItem = (section, id) => trip[section].find(x => x.id === id);
