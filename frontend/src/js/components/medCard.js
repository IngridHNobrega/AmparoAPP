import { getTurno, toMinutes } from '../core/time.js';
import { esc } from '../core/utils.js';

export function renderMedCard(med, { dose, nowMinutes, perfilId, isAdmin, isNext = false }) {
  const tomado = dose?.st === 'Tomado';
  const atrasado = !dose && med.critico && nowMinutes - toMinutes(med.hora) > 30;
  const classeEstado = tomado ? 'ok card-done' : atrasado ? 'alerta' : dose ? 'aviso' : isNext ? 'med-destaque' : '';

  const badge = tomado
    ? '<span class="med-badge badge-ok">✅ Concluído</span>'
    : atrasado
      ? '<span class="med-badge badge-alerta">⚠️ Atrasado (+30 min)</span>'
      : isNext
        ? '<span class="med-badge badge-next">🕒 Próximo horário</span>'
        : dose
          ? `<span class="med-badge badge-aviso">⏸️ ${esc(dose.st)}</span>`
          : '';

  if (tomado) {
    return `
      <article class="card ${classeEstado}">
        <div class="med-topo">
          <div>
            <div class="hora hora-compacta">${esc(med.hora)} • ${getTurno(med.hora)}</div>
            <h3>${esc(med.nome)} ${esc(med.dose)}</h3>
          </div>
          ${badge}
        </div>
        <p role="status" class="med-status-text">
          Administrado por <b>${esc(dose.por)}</b> às <b>${esc(dose.h)}</b>.
        </p>
        ${isAdmin ? `<button type="button" class="sec btn-compact" data-a="excluir" data-id="${med.id}">Excluir medicamento</button>` : ''}
      </article>`;
  }

  return `
    <article class="card ${classeEstado}">
      <div class="med-topo">
        <div class="hora">${esc(med.hora)}</div>
        ${badge}
      </div>
      <div>${getTurno(med.hora)}</div>
      <h3>${esc(med.nome)} ${esc(med.dose)}</h3>
      <p>${esc(med.via)}, ${esc(med.cor)}</p>
      ${atrasado ? '<p><b>Atrasado há mais de 30 minutos.</b> Alerta prioritário enviado a Carlos (simulação).</p>' : ''}
      ${dose ? `<p><b>${esc(dose.st)}</b> por ${esc(dose.por)} às ${esc(dose.h)}. ${esc(dose.motivo || '')}</p>` : ''}
      <button type="button" class="pri" data-a="tomar" data-id="${med.id}">
        ${perfilId === 'idoso' ? '✓ Confirmar que Tomei' : '✓ Confirmar administração'}
      </button>
      <div class="btn-row">
        <button type="button" class="sec" data-a="adiar" data-id="${med.id}">Adiar</button>
        <button type="button" class="sec" data-a="nao" data-id="${med.id}">Não administrado</button>
      </div>
      ${isAdmin ? `<button type="button" class="sec btn-compact" data-a="excluir" data-id="${med.id}">Excluir medicamento</button>` : ''}
    </article>`;
}
