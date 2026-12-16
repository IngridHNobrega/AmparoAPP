import { $ } from '../core/utils.js';

export function openModal(html, onConfirm, confirmLabel = 'Confirmar') {
  const dlg = $('#dlg');
  if (!dlg) return;

  dlg.innerHTML = `
    <div class="modal-body">${html}</div>
    <div class="modal-actions">
      ${onConfirm ? `<button type="button" class="pri" id="ok">${confirmLabel}</button>` : ''}
      <button type="button" class="sec" id="nao">Fechar</button>
    </div>`;

  if (!dlg.open) {
    dlg.showModal();
  }

  $('#nao').onclick = () => dlg.close();
  dlg.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.onclick = () => dlg.close();
  });

  if (onConfirm) {
    $('#ok').onclick = () => {
      const result = onConfirm();
      if (result !== false && result !== 'swap') {
        dlg.close();
      }
    };
  }
}

export function closeModal() {
  const dlg = $('#dlg');
  if (dlg?.open) dlg.close();
}

export function isModalOpen() {
  return Boolean($('#dlg')?.open);
}
