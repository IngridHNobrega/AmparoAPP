import { DIAS_SEMANA, getWeekdayKey, toISODate } from '../core/calendar.js';
import { isSpeaking } from '../core/speech.js';
import { getDosesDia, ordenarMeds } from '../core/state.js';
import { esc } from '../core/utils.js';

export function renderMedsView(state) {
  const meds = ordenarMeds();
  const hojeKey = getWeekdayKey(toISODate(new Date()));
  const speaking = isSpeaking();

  return `
    <section class="meds-screen" aria-labelledby="titulo-meds">
      <div class="section-head">
        <div>
          <h2 id="titulo-meds">Remédios da Semana</h2>
          <p class="section-help">Toque no botão à esquerda de cada remédio para marcar ou escolher opções de administração.</p>
        </div>
        ${state.perfil !== 'idoso' ? `
          <button type="button" class="pri btn-inline" data-a="abrirCadastro">+ Novo remédio</button>` : ''}
      </div>

      ${state.modo ? `
        <button type="button" class="speech-btn ${speaking ? 'is-speaking' : ''}" data-a="ouvir">
          ${speaking ? '⏹️ Parar Leitura' : '🔊 Ouvir Lembrete'}
        </button>` : ''}

      <div class="week-grid">
        ${DIAS_SEMANA.map(dia => {
          const dosesDia = getDosesDia(dia.key);
          const ehHoje = dia.key === hojeKey;
          const totalTomados = meds.filter(m => dosesDia[m.id]?.st === 'Tomado').length;

          return `
            <article class="day-quadrant ${ehHoje ? 'is-today' : ''}">
              <header class="day-quad-head">
                <div>
                  <h3>${esc(dia.nome)}</h3>
                  <span class="day-progress">${totalTomados}/${meds.length} tomados</span>
                </div>
                ${ehHoje ? '<span class="med-badge badge-next">Hoje</span>' : ''}
              </header>

              <ul class="med-vertical-list">
                ${meds.map(med => {
                  const d = dosesDia[med.id];
                  const status = d?.st || 'Pendente';
                  const classeEstado = status === 'Tomado'
                    ? 'is-tomado'
                    : status === 'Adiado'
                      ? 'is-adiado'
                      : status === 'Não administrado'
                        ? 'is-recusado'
                        : '';

                  return `
                    <li class="med-week-item ${classeEstado}">
                      <button
                        type="button"
                        class="med-opt-btn ${status === 'Tomado' ? 'is-tomado-btn' : ''}"
                        data-a="opcoesMed"
                        data-dia="${esc(dia.key)}"
                        data-id="${med.id}"
                        aria-label="Opções de administração para ${esc(med.nome)} na ${esc(dia.nome)}">
                        ${status === 'Tomado' ? '✓' : '⚙️'}
                      </button>

                      <div class="med-week-icon" aria-hidden="true">${esc(med.icone || '💊')}</div>

                      <div class="med-week-info">
                        <div class="med-week-top">
                          <span class="med-week-hora">${esc(med.hora)}</span>
                          <strong class="med-week-nome">${esc(med.nome)}</strong>
                        </div>
                        <span class="med-week-dose">${esc(med.dose)} • ${esc(med.via)}</span>
                        ${d
                          ? `<span class="med-week-status">${esc(d.st)} por ${esc(d.por)} às ${esc(d.h)}</span>`
                          : '<span class="med-week-status">Aguardando administração</span>'}
                      </div>
                    </li>`;
                }).join('')}
              </ul>
            </article>`;
        }).join('')}
      </div>
    </section>`;
}
