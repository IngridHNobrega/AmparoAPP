import { esc } from '../core/utils.js';

export function renderHeader(perfil, state, horaFormatada, backendOnline) {
  // No Histórico (inspirado no Napper), o topo exibe apenas a logo e a foto/nome de quem está usando
  if (state.aba === 'hist') {
    return `
      <div class="napper-top-bar">
        <button type="button" class="napper-logo-link" data-a="aba" data-id="inicio" aria-label="Voltar para o início">
          <img class="logo logo-compact" src="assets/logo-amparo.svg" alt="AmparoApp">
        </button>
        <button type="button" class="napper-user-pill" data-a="trocarPerfil" title="Trocar usuário">
          <img class="avatar-mini" src="${esc(perfil.avatar)}" alt="Foto de ${esc(perfil.nome)}">
          <span>${esc(perfil.nome)}</span>
        </button>
      </div>`;
  }

  const naHome = state.aba === 'inicio';

  return `
    <div class="user-bar">
      <div class="user-chip">
        <img class="avatar-mini" src="${esc(perfil.avatar)}" alt="Foto de ${esc(perfil.nome)}">
        <div class="user-meta">
          <strong>${esc(perfil.nome)}</strong>
          <span>${esc(perfil.papel)}</span>
        </div>
      </div>
      <div class="user-bar-btns">
        ${naHome ? '' : '<button type="button" class="btn-inline" data-a="aba" data-id="inicio">🏠 Início</button>'}
        <button type="button" class="btn-inline sec" data-a="trocarPerfil">Trocar usuário</button>
      </div>
    </div>
    <div class="header-actions">
      <button type="button" id="modo" class="btn-inline" data-a="modo" aria-pressed="${state.modo}">
        ${state.modo ? 'Desativar Modo Idoso' : 'Ativar Modo Idoso'}
      </button>
      <span class="relogio-chip">🕒 ${esc(horaFormatada)}</span>
      ${backendOnline ? '<span class="status-pill online" title="API Backend conectada">API ativa</span>' : ''}
    </div>`;
}
