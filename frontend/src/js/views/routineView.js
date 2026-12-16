import { ehAdmin } from '../core/state.js';
import { esc } from '../core/utils.js';

const HORAS_DIA = Array.from({ length: 17 }, (_, i) => String(i + 6).padStart(2, '0')); // 06 até 22

export function renderRoutineView(state) {
  const isAdmin = ehAdmin();
  const tarefasOrdenadas = [...state.tarefas].sort((a, b) => a.hora.localeCompare(b.hora));

  return `
    <section class="routine-screen" aria-labelledby="titulo-rotina">
      <div class="section-head">
        <div>
          <h2 id="titulo-rotina">Agenda de Rotina (Dia)</h2>
          <p class="section-help">Horários organizados na esquerda e atividades previstas à direita.</p>
        </div>
        ${state.perfil !== 'idoso' ? `
          <button type="button" class="pri btn-inline" data-a="abrirNovaTarefa">+ Nova tarefa</button>` : ''}
      </div>

      <div class="day-agenda" role="region" aria-label="Grade horária do dia">
        ${HORAS_DIA.map(hh => {
          const itensHora = tarefasOrdenadas.filter(t => t.hora.slice(0, 2) === hh);
          const medsHora = state.meds.filter(m => m.hora.slice(0, 2) === hh);

          return `
            <div class="agenda-row ${itensHora.length || medsHora.length ? 'has-event' : ''}">
              <div class="time-gutter" aria-label="${hh} horas">
                <span>${hh}:00</span>
              </div>
              <div class="event-track">
                ${medsHora.map(m => `
                  <div class="agenda-pill agenda-med">
                    <span>${esc(m.icone || '💊')} <strong>${esc(m.hora)}</strong> — ${esc(m.nome)} ${esc(m.dose)}</span>
                  </div>`).join('')}

                ${itensHora.map(t => `
                  <article class="agenda-event ${t.status === 'Concluído' ? 'is-done' : t.status === 'Em andamento' ? 'is-progress' : ''}">
                    <div class="agenda-event-top">
                      <span class="agenda-event-time">${esc(t.hora)} • ${esc(t.cat)}</span>
                      <span class="med-badge ${t.status === 'Concluído' ? 'badge-ok' : t.status === 'Em andamento' ? 'badge-next' : 'badge-aviso'}">
                        ${esc(t.status)}
                      </span>
                    </div>
                    <h3 class="agenda-event-title">${esc(t.txt)}</h3>
                    <p class="agenda-event-meta">Responsável: <strong>${esc(t.resp)}</strong></p>

                    <div class="agenda-event-actions">
                      ${t.status === 'Concluído'
                        ? ''
                        : `<button type="button" class="pri btn-inline" data-a="tarefa" data-id="${t.id}">
                            ${t.status === 'Pendente' ? 'Começar' : 'Concluir'}
                           </button>`}
                      ${isAdmin ? `
                        <label class="assign-inline">Atribuir:
                          <select data-resp="${t.id}">
                            ${state.rede.map(r => `<option ${r.nome === t.resp ? 'selected' : ''}>${esc(r.nome)}</option>`).join('')}
                          </select>
                        </label>` : ''}
                    </div>
                  </article>`).join('')}

                ${!itensHora.length && !medsHora.length ? '<div class="agenda-empty-slot" aria-hidden="true"></div>' : ''}
              </div>
            </div>`;
        }).join('')}
      </div>

      <div class="card">
        <h3>Aferir sinais vitais</h3>
        <div class="btn-row">
          <label>Pressão (ex.: 120x80)<input id="pa" placeholder="120x80"></label>
          <label>Glicemia (mg/dL)<input id="gl" type="number" placeholder="110"></label>
        </div>
        <button type="button" class="pri" data-a="sinais">Registrar sinais vitais</button>
      </div>

      <h2>Consultas e exames</h2>
      ${state.agenda.map(a => `
        <div class="card">
          <h3>${esc(a.data)}: ${esc(a.esp)}</h3>
          <p>${esc(a.medico)}<br>${esc(a.local)}<br>Preparo: <strong>${esc(a.preparo)}</strong></p>
        </div>`).join('')}
    </section>`;
}
