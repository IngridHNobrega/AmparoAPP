import { agora } from '../core/state.js';
import { formatMinutes } from '../core/time.js';
import { esc } from '../core/utils.js';

export function renderHistoryView(state) {
  const nowMinutes = agora();

  return `
    <h2>Histórico de cuidados</h2>
    ${state.hist.map(h => `
      <div class="card">
        <b>${formatMinutes(h.min)}, ${esc(h.autor)}</b>
        <p>${esc(h.txt)}</p>
        ${h.ret
          ? '<p><b>Retificado.</b> O registro original foi mantido.</p>'
          : h.med != null && nowMinutes - h.min <= 120
            ? `<button type="button" class="sec" data-a="retificar" data-id="${h.id}">Retificar com justificativa</button>`
            : ''}
      </div>`).join('')}`;
}
