import { esc } from '../core/utils.js';

export function renderHeader(perfil, state, horaFormatada, backendOnline) {
  return `
    <div class="user-bar">
      <div class="user-chip">
        <img class="avatar-mini" src="${esc(perfil.avatar)}" alt="Foto de ${esc(perfil.nome)}">
        <div class="user-meta">
          <strong>${esc(perfil.nome)}</strong>
          <span>${esc(perfil.papel)}</span>
        </div>
      </div>
      <button type="button" class="btn-inline sec" data-a="trocarPerfil">Trocar usuário</button>
    </div>
    <div class="header-actions">
      <button type="button" id="modo" class="btn-inline" data-a="modo" aria-pressed="${state.modo}">
        ${state.modo ? 'Desativar Modo Idoso' : 'Ativar Modo Idoso'}
      </button>
      ${backendOnline ? '<span class="status-pill online" title="API Backend conectada">API ativa</span>' : ''}
    </div>
    <p class="relogio-inline">Horário da demonstração: <b>${esc(horaFormatada)}</b></p>`;
}
