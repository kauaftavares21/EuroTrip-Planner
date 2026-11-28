/**
 * Tabelas com a classe "stack" viram cartões no celular; cada célula mostra o
 * nome da coluna via CSS (`td::before { content: attr(data-l) }`).
 * Este observador preenche `data-l` em toda célula nova com o texto do cabeçalho.
 */
function labelCells() {
  for (const cell of document.querySelectorAll('.stack td:not([data-l])')) {
    // Índice da coluna considerando colspan das células anteriores.
    let column = 0;
    let prev = cell;
    while ((prev = prev.previousElementSibling)) column += prev.colSpan;
    cell.dataset.l = cell.closest('table').rows[0].cells[column]?.textContent || '';
  }
}

export function watchStackTables() {
  new MutationObserver(labelCells).observe(document, { childList: true, subtree: true });
}
