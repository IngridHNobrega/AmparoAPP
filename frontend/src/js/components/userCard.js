import { esc } from '../core/utils.js';

export function renderUserRecordCard(perfil) {
  const f = perfil.ficha;
  const itens = [
    ['Nome completo', perfil.nomeCompleto],
    ['Papel no cuidado', f.vinculo],
    ['Idade', `${f.idade} anos (${f.nascimento})`],
    ['Telefone', f.telefone],
    f.email ? ['E-mail', f.email] : null,
    ['Endereço', f.endereco],
    f.sangue ? ['Tipo sanguíneo', f.sangue] : null,
    f.cronicas ? ['Condições de saúde', f.cronicas] : null,
    f.alergias ? ['Alergias', f.alergias.join(', ')] : null,
    f.sus ? ['Cartão SUS', f.sus] : null,
    f.medicoReferencia ? ['Médico de referência', f.medicoReferencia] : null,
    f.contatoEmergencia ? ['Contato de emergência', f.contatoEmergencia] : null,
    f.turno ? ['Turno de atendimento', f.turno] : null,
    f.registro ? ['Qualificação', f.registro] : null,
    f.disponibilidade ? ['Disponibilidade', f.disponibilidade] : null,
    f.permissoesResumo ? ['Responsabilidades', f.permissoesResumo] : null,
    ['Observações', f.observacoes]
  ].filter(Boolean);

  return `
    <section class="card">
      <span class="badge-demo">Ficha fictícia para demonstração do MVP</span>
      <div class="ficha-header">
        <img class="ficha-avatar" src="${esc(perfil.avatar)}" alt="Foto de ${esc(perfil.nome)}">
        <div>
          <h3>${esc(perfil.nome)}</h3>
          <p class="ficha-sub">${esc(perfil.papel)}</p>
        </div>
      </div>
      <ul class="ficha-lista">
        ${itens.map(([rotulo, valor]) => `<li><b>${esc(rotulo)}:</b> ${esc(valor)}</li>`).join('')}
      </ul>
    </section>`;
}

export function renderClinicalSummaryCard(idoso) {
  return `
    <div class="card alerta">
      <h3>Ficha de emergência: ${esc(idoso.nome)}, ${idoso.idade} anos</h3>
      <p>
        Tipo sanguíneo: <b>${esc(idoso.sangue)}</b><br>
        Alergias: <b>${esc(idoso.alergias.join(', '))}</b><br>
        Condições: ${esc(idoso.cronicas)}<br>
        Cartão SUS: ${esc(idoso.sus)}<br>
        Endereço: ${esc(idoso.endereco)}
      </p>
    </div>`;
}
