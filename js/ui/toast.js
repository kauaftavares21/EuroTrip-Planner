/** Aviso temporário no rodapé, com botão "Desfazer" opcional. */
import { $, esc } from '../lib/util.js';

const VISIBLE_MS = 5000;
let hideTimer = 0;

/**
 * @param {string} message
 * @param {() => void} [onUndo] se informado, mostra o botão "Desfazer".
 */
export function toast(message, onUndo) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(message)}</span>` + (onUndo ? '<button type="button" id="undoBtn">Desfazer</button>' : '');
  el.hidden = false;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => (el.hidden = true), VISIBLE_MS);

  if (onUndo) {
    $('#undoBtn').onclick = () => {
      onUndo();
      el.hidden = true;
    };
  }
}
