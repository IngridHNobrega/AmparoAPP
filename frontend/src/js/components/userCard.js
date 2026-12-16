import { esc } from '../core/utils.js';

export function renderUserRecordCard(perfil) {
  const f = perfil.ficha;
  const itens = [
    ['Nome completo', perfil.nomeCompleto, true],
    ['Papel no cuidado', f.vinculo, true],
    ['Idade', `${f.idade} anos (${f.nascimento})`, false],
    ['Telefone', f.telefone, true],
    f.email ? ['E-mail', f.email, false] : null,
    ['Endereço', f.endereco, false],
    f.turno ? ['Turno de atendimento', f.turno, true] : null,
    f.registro ? ['Qualificação', f.registro, false] : null,
    f.disponibilidade ? ['Disponibilidade', f.disponibilidade, true] : null,
    f.permissoesResumo ? ['Responsabilidades', f.permissoesResumo, false] : null,
    ['Observações', f.observacoes, false]
  ].filter(Boolean);

  return `
    <section class="card ficha-linear-card">
      <span class="badge-demo">Ficha fictícia para demonstração do MVP</span>
      <div class="ficha-header">
        <img class="ficha-avatar" src="${esc(perfil.avatar)}" alt="Foto de ${esc(perfil.nome)}">
        <div>
          <h3>${esc(perfil.nome)}</h3>
          <p class="ficha-sub">${esc(perfil.papel)}</p>
        </div>
      </div>
      <dl class="ficha-linear">
        ${itens.map(([rotulo, valor, destaque]) => `
          <div class="ficha-row">
            <dt>${esc(rotulo)}</dt>
            <dd>${destaque ? `<strong>${esc(valor)}</strong>` : esc(valor)}</dd>
          </div>`).join('')}
      </dl>
    </section>`;
}

export function renderClinicalSummaryCard(idoso, meds = []) {
  const continuos = meds
    .filter(m => m.critico)
    .map(m => `${m.nome} ${m.dose} (${m.hora})`)
    .join(' • ');

  const linhas = [
    ['Nome completo', `${idoso.nome} (${idoso.idade} anos)`, true],
    ['Tipo sanguíneo', idoso.sangue, true],
    ['Alergias graves', idoso.alergias.join(', '), true],
    ['Condições crônicas', idoso.cronicas, true],
    ['Cartão SUS', idoso.sus, true],
    ['Contato de emergência', idoso.contatoEmergencia || 'Carlos Ribeiro (Filho) — (61) 90000-0001', true],
    ['Médico de referência', idoso.medicoReferencia || 'Dra. Paula Lima — Cardiologia', false],
    continuos ? ['Medicamentos contínuos', continuos, true] : null,
    ['Telefone', idoso.telefone || '(61) 90000-0010 (fictício)', false],
    ['Endereço', idoso.endereco, false]
  ].filter(Boolean);

  return `
    <section class="card ficha-linear-card alerta-suave">
      <span class="med-badge badge-alerta">Ficha Clínica Linear do Idoso</span>
      <dl class="ficha-linear">
        ${linhas.map(([rotulo, valor, destaque]) => `
          <div class="ficha-row">
            <dt>${esc(rotulo)}</dt>
            <dd>${destaque ? `<strong>${esc(valor)}</strong>` : esc(valor)}</dd>
          </div>`).join('')}
      </dl>
    </section>`;
}
