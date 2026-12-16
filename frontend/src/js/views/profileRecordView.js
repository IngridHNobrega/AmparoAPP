import { renderQrCodeSection } from '../components/qrCodeCard.js';
import { renderClinicalSummaryCard, renderUserRecordCard } from '../components/userCard.js';
import { ehAdmin } from '../core/state.js';
import { formatMinutes } from '../core/time.js';
import { esc } from '../core/utils.js';

export function renderProfileRecordView(state, perfil) {
  const idoso = state.idoso;

  return `
    <section class="record-screen" aria-labelledby="titulo-ficha">
      <h2 id="titulo-ficha">Ficha Clínica da Pessoa Idosa</h2>
      ${renderClinicalSummaryCard(idoso, state.meds)}
      ${renderQrCodeSection(idoso)}

      <h2>Ficha do Usuário Conectado</h2>
      ${renderUserRecordCard(perfil)}

      ${state.perfil === 'idoso' ? `
        <h2>Contatos de apoio</h2>
        ${state.rede.map(r => `
          <div class="card">
            <h3>${esc(r.nome)}</h3>
            <p><strong>${esc(r.papel)}</strong></p>
          </div>`).join('')}` : `
        <label>Período do relatório
          <select id="periodo">
            ${[7, 15, 30, 90].map(d => `<option value="${d}" ${d == state.periodo ? 'selected' : ''}>Últimos ${d} dias</option>`).join('')}
          </select>
        </label>
        <div class="card">
          <h3>Relatório de ${esc(idoso.nome)}</h3>
          <p>Adesão aos medicamentos: <strong>${state.adesao[state.periodo]}%</strong> (dado de demonstração)</p>
          <h3>Sinais vitais recentes</h3>
          ${state.sinais.map(s => `<p><strong>${esc(s.quando)}:</strong> ${esc(s.v)}</p>`).join('')}
          <h3>Últimos registros</h3>
          ${state.hist.slice(0, 8).map(h => `<p><strong>${formatMinutes(h.min)}, ${esc(h.autor)}:</strong> ${esc(h.txt)}</p>`).join('')}
        </div>
        <button type="button" class="pri" data-a="imprimir">🖨️ Imprimir ou salvar PDF</button>
        ${ehAdmin() ? `
          <button type="button" data-a="link">🔗 Gerar link para profissional</button>
          ${state.link ? `
            <div class="card aviso">
              Link fictício: <strong>amparo.exemplo/r/${esc(state.link)}</strong><br>
              Expira em 24 horas.
              <button type="button" class="sec" data-a="revogar">Revogar link</button>
            </div>` : ''}
          <h2>Rede de cuidado</h2>
          ${state.rede.map((r, idx) => `
            <div class="card">
              <h3>${esc(r.nome)}</h3>
              <p><strong>${esc(r.papel)}</strong></p>
              ${r.papel === 'Administrador' ? '' : `<button type="button" data-a="titular" data-id="${idx}">Tornar Administrador</button>`}
              <button type="button" class="sec" data-a="remover" data-id="${idx}">Remover da rede</button>
            </div>`).join('')}` : ''}`}
    </section>`;
}
