import { ehAdmin } from '../core/state.js';
import { esc } from '../core/utils.js';

export function renderRoutineView(state) {
  const isAdmin = ehAdmin();

  return `
    <h2>Cuidados do dia</h2>
    ${state.tarefas.map(t => `
      <div class="card ${t.status === 'Concluído' ? 'ok' : ''}">
        <h3>${esc(t.cat)}</h3>
        <p>
          ${esc(t.txt)}<br>
          Responsável: ${esc(t.resp)}<br>
          Situação: <b>${esc(t.status)}</b>
        </p>
        ${t.status === 'Concluído'
          ? ''
          : `<button type="button" class="pri" data-a="tarefa" data-id="${t.id}">
              ${t.status === 'Pendente' ? 'Começar' : 'Concluir'}
             </button>`}
        ${isAdmin ? `
          <label>Atribuir a
            <select data-resp="${t.id}">
              ${state.rede.map(r => `<option ${r.nome === t.resp ? 'selected' : ''}>${esc(r.nome)}</option>`).join('')}
            </select>
          </label>` : ''}
      </div>`).join('')}

    <div class="card">
      <h3>Sinais vitais</h3>
      <label>Pressão arterial (ex.: 120x80)<input id="pa" placeholder="120x80"></label>
      <label>Glicemia (mg/dL)<input id="gl" type="number" placeholder="110"></label>
      <button type="button" class="pri" data-a="sinais">Registrar sinais</button>
    </div>

    <h2>Consultas e exames</h2>
    ${state.agenda.map(a => `
      <div class="card">
        <h3>${esc(a.data)}: ${esc(a.esp)}</h3>
        <p>${esc(a.medico)}<br>${esc(a.local)}<br>Preparo: ${esc(a.preparo)}</p>
      </div>`).join('')}`;
}
