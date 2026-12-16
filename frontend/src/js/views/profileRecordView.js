import { renderClinicalSummaryCard, renderUserRecordCard } from '../components/userCard.js';
import { ehAdmin } from '../core/state.js';
import { formatMinutes } from '../core/time.js';
import { esc } from '../core/utils.js';

export function renderProfileRecordView(state, perfil) {
  const idoso = state.idoso;

  if (state.perfil === 'idoso') {
    return `
      <h2>Minha ficha</h2>
      ${renderUserRecordCard(perfil)}
      ${renderClinicalSummaryCard(idoso)}
      <h2>Contatos de apoio</h2>
      ${state.rede.map(r => `
        <div class="card">
          <h3>${esc(r.nome)}</h3>
          <p>${esc(r.papel)}</p>
        </div>`).join('')}`;
  }

  return `
    <h2>Minha ficha de usuário</h2>
    ${renderUserRecordCard(perfil)}
    <h2>Ficha clínica da pessoa assistida</h2>
    ${renderClinicalSummaryCard(idoso)}
    <label>Período do relatório
      <select id="periodo">
        ${[7, 15, 30, 90].map(d => `<option value="${d}" ${d == state.periodo ? 'selected' : ''}>Últimos ${d} dias</option>`).join('')}
      </select>
    </label>
    <div class="card">
      <h3>Relatório de ${esc(idoso.nome)}</h3>
      <p>Adesão aos medicamentos: <b>${state.adesao[state.periodo]}%</b> (dado de demonstração)</p>
      <h3>Sinais vitais recentes</h3>
      ${state.sinais.map(s => `<p>${esc(s.quando)}: ${esc(s.v)}</p>`).join('')}
      <h3>Intercorrências e registros de hoje</h3>
      ${state.hist.map(h => `<p>${formatMinutes(h.min)}, ${esc(h.autor)}: ${esc(h.txt)}</p>`).join('')}
    </div>
    <button type="button" class="pri" data-a="imprimir">Imprimir ou salvar PDF</button>
    ${ehAdmin() ? `
      <button type="button" data-a="link">Gerar link para profissional</button>
      ${state.link ? `
        <div class="card aviso">
          Link fictício: amparo.exemplo/r/${esc(state.link)}<br>
          Expira em 24 horas.
          <button type="button" class="sec" data-a="revogar">Revogar link</button>
        </div>` : ''}
      <h2>Rede de cuidado</h2>
      ${state.rede.map((r, idx) => `
        <div class="card">
          <h3>${esc(r.nome)}</h3>
          <p>${esc(r.papel)}</p>
          ${r.papel === 'Administrador' ? '' : `<button type="button" data-a="titular" data-id="${idx}">Tornar Administrador</button>`}
          <button type="button" class="sec" data-a="remover" data-id="${idx}">Remover da rede</button>
        </div>`).join('')}` : ''}`;
}
