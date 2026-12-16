import { $, esc } from '../core/utils.js';

export function showToast(mensagem, tipo = 'aviso') {
  const container = $('#toast');
  if (!container) return;
  container.innerHTML = `
    <div class="card ${esc(tipo)}" role="status">
      <p style="margin:0">${esc(mensagem)}</p>
      <button type="button" class="sec" data-a="fechaToast">Entendi</button>
    </div>`;
}

export function clearToast() {
  const container = $('#toast');
  if (container) container.innerHTML = '';
}
