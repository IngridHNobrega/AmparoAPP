import { esc } from '../core/utils.js';

export function renderProfileSelectView(perfis, backendOnline) {
  return `
    <section class="profile-screen" aria-labelledby="titulo-perfis">
      <h1 id="titulo-perfis">Quem está usando o AmparoApp?</h1>
      <p class="profile-subtitle">Escolha seu perfil para abrir a demonstração do MVP</p>

      <div class="profile-grid" role="list">
        ${perfis.map(p => `
          <button type="button" class="profile-card-btn" role="listitem" data-a="entrar" data-id="${esc(p.id)}">
            <span class="profile-avatar-ring">
              <img class="profile-avatar-img" src="${esc(p.avatar)}" alt="Foto de ${esc(p.nome)}">
            </span>
            <span class="profile-name">${esc(p.nome)}</span>
            <span class="profile-role">${esc(p.papel)}</span>
            <span class="profile-desc">${esc(p.descricaoCurta)}</span>
          </button>
        `).join('')}
      </div>

      <div class="card demo-note">
        <div class="demo-note-top">
          <b>Modo de demonstração MVP</b>
          <span class="status-pill ${backendOnline ? 'online' : 'offline'}">
            ${backendOnline ? 'API conectada' : 'Modo offline (mock)'}
          </span>
        </div>
        <p class="demo-note-text">Cada perfil abre com layout adaptado e ficha fictícia pronta para apresentação.</p>
        <button type="button" class="sec" data-a="restaurar">Restaurar Dados de Demonstração</button>
      </div>
    </section>`;
}
