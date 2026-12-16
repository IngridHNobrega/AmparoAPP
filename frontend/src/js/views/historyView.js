import {
  DIAS_SEMANA,
  formatDateLongBR,
  formatMonthYearBR,
  getMonthGrid,
  getWeekDays,
  parseISODate,
  toISODate
} from '../core/calendar.js';
import { agora, getCicloDia } from '../core/state.js';
import { formatMinutes, toMinutes } from '../core/time.js';
import { esc } from '../core/utils.js';
import { CICLO_TIPOS } from '../data/mock-data.js';

function getProgressForEvent(hora, periodo, acordar, dormir) {
  const m = toMinutes(hora);

  if (periodo === 'dia') {
    const start = toMinutes(acordar || '06:30');
    const end = Math.max(start + 60, toMinutes(dormir || '22:00'));
    return Math.max(0, Math.min(1, (m - start) / (end - start)));
  }

  // Noite: faixa padrão 18:00 até horário de acordar na manhã seguinte
  const nightStart = 18 * 60;
  const wakeNextDay = toMinutes(acordar || '06:30') + 24 * 60;
  const normalized = m < 12 * 60 ? m + 24 * 60 : m;
  return Math.max(0, Math.min(1, (normalized - nightStart) / (wakeNextDay - nightStart)));
}

function renderArcSvg(ciclo, periodo) {
  const cx = 210;
  const cy = 205;
  const radius = 152;
  const eventosPeriodo = [...ciclo.eventos]
    .filter(ev => ev.periodo === periodo)
    .sort((a, b) => a.hora.localeCompare(b.hora));

  const startLabel = periodo === 'dia' ? (ciclo.acordar || '06:30') : '18:00';
  const endLabel = periodo === 'dia' ? (ciclo.dormir || '22:00') : (ciclo.acordar || '06:30');

  // Evita sobreposição quando eventos ocorrem em horários muito próximos
  let lastT = -1;
  let radialStep = 0;

  const nodesSvg = eventosPeriodo.map(ev => {
    const tipoMeta = CICLO_TIPOS[ev.tipo] || { icon: '📌', cor: '#0F4C5C', label: ev.tipo };
    const t = getProgressForEvent(ev.hora, periodo, ciclo.acordar, ciclo.dormir);
    if (lastT >= 0 && Math.abs(t - lastT) < 0.065) {
      radialStep = radialStep === 0 ? 1 : radialStep === 1 ? -1 : 0;
    } else {
      radialStep = 0;
    }
    lastT = t;

    const rNode = radius + radialStep * 24;
    const theta = Math.PI * (1 - t);
    const x = cx + rNode * Math.cos(theta);
    const y = cy - rNode * Math.sin(theta);

    return `
      <g class="arc-node" data-a="detalheEvento" data-id="${ev.id}" role="button" tabindex="0"
         aria-label="${esc(ev.hora)} - ${esc(ev.titulo)}">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19" fill="${tipoMeta.cor}" stroke="#FFFFFF" stroke-width="3"/>
        <text x="${x.toFixed(1)}" y="${(y + 6).toFixed(1)}" text-anchor="middle" font-size="18">${tipoMeta.icon}</text>
        <text x="${x.toFixed(1)}" y="${(y + 31).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1A202C">${esc(ev.hora)}</text>
      </g>`;
  }).join('');

  return `
    <div class="arc-container ${periodo === 'noite' ? 'is-night' : 'is-day'}">
      <svg class="arc-svg" viewBox="0 0 420 250" role="img"
           aria-label="Linha do tempo em meia-lua do período ${periodo === 'dia' ? 'Dia' : 'Noite'}">
        <!-- Trilha base da meia-lua -->
        <path d="M 58 205 A 152 152 0 0 1 362 205"
              fill="none"
              stroke="${periodo === 'noite' ? '#C7D2FE' : '#CBD5E1'}"
              stroke-width="14"
              stroke-linecap="round"/>
        <!-- Arco ativo -->
        <path d="M 58 205 A 152 152 0 0 1 362 205"
              fill="none"
              stroke="${periodo === 'noite' ? '#4338CA' : '#5B5FC7'}"
              stroke-width="8"
              stroke-linecap="round"/>
        <!-- Rótulos de início e fim do arco -->
        <text x="58" y="236" text-anchor="middle" font-size="13" font-weight="700" fill="#334155">
          ${periodo === 'dia' ? 'Acordar' : 'Anoitecer'} ${esc(startLabel)}
        </text>
        <text x="362" y="236" text-anchor="middle" font-size="13" font-weight="700" fill="#334155">
          ${periodo === 'dia' ? 'Dormir' : 'Amanhecer'} ${esc(endLabel)}
        </text>
        ${nodesSvg}
      </svg>

      <!-- Controle Circadiano Sol / Lua no centro da meia-lua -->
      <div class="circadian-center" role="group" aria-label="Alternar ciclo Dia ou Noite">
        <button type="button"
                class="circadian-btn sun-btn ${periodo === 'dia' ? 'is-active' : ''}"
                data-a="cicloPeriodo"
                data-id="dia"
                aria-pressed="${periodo === 'dia'}"
                title="Visualizar ciclo do Dia">
          <span aria-hidden="true">☀️</span>
          <span>Dia</span>
        </button>
        <button type="button"
                class="circadian-btn moon-btn ${periodo === 'noite' ? 'is-active' : ''}"
                data-a="cicloPeriodo"
                data-id="noite"
                aria-pressed="${periodo === 'noite'}"
                title="Visualizar ciclo da Noite">
          <span aria-hidden="true">🌙</span>
          <span>Noite</span>
        </button>
      </div>
    </div>`;
}

function renderClueCalendar(state) {
  const selectedISO = state.diaSelecionado;
  const hojeISO = toISODate(new Date());
  const selectedDt = parseISODate(selectedISO);
  const viewYear = state.calMesAno?.year ?? selectedDt.getFullYear();
  const viewMonth = state.calMesAno?.month ?? selectedDt.getMonth();

  if (!state.calendarioAberto) {
    const weekDays = getWeekDays(selectedISO);
    return `
      <section class="clue-calendar card" aria-label="Calendário semanal">
        <div class="clue-cal-head">
          <button type="button" class="clue-expand-btn" data-a="toggleCalendario" aria-expanded="false">
            <span class="clue-month-label">📅 ${esc(formatMonthYearBR(selectedDt.getFullYear(), selectedDt.getMonth()))}</span>
            <span class="clue-expand-hint">Abrir mês ▾</span>
          </button>
        </div>

        <div class="clue-week-strip">
          ${weekDays.map(d => {
            const hasEvents = Boolean(state.ciclosPorDia[d.iso]?.eventos?.length);
            const active = d.iso === selectedISO;
            const isToday = d.iso === hojeISO;
            return `
              <button type="button"
                      class="clue-day-pill ${active ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}"
                      data-a="selecionarDia"
                      data-id="${d.iso}"
                      aria-pressed="${active}">
                <span class="clue-day-name">${esc(d.curto)}</span>
                <span class="clue-day-num">${d.diaNumero}</span>
                <span class="clue-dot ${hasEvents ? 'has-data' : ''}" aria-hidden="true"></span>
              </button>`;
          }).join('')}
        </div>
      </section>`;
  }

  const cells = getMonthGrid(viewYear, viewMonth);
  return `
    <section class="clue-calendar card is-expanded" aria-label="Calendário mensal completo">
      <div class="clue-cal-head">
        <div class="clue-month-nav">
          <button type="button" class="btn-inline sec" data-a="mudarMes" data-id="-1" aria-label="Mês anterior">◀</button>
          <strong class="clue-month-label">${esc(formatMonthYearBR(viewYear, viewMonth))}</strong>
          <button type="button" class="btn-inline sec" data-a="mudarMes" data-id="1" aria-label="Próximo mês">▶</button>
        </div>
        <button type="button" class="btn-inline sec" data-a="toggleCalendario" aria-expanded="true">
          Fechar mês ▴
        </button>
      </div>

      <div class="clue-weekdays">
        ${DIAS_SEMANA.map(d => `<span>${esc(d.curto)}</span>`).join('')}
      </div>

      <div class="clue-month-grid">
        ${cells.map(cell => {
          const hasEvents = Boolean(state.ciclosPorDia[cell.iso]?.eventos?.length);
          const active = cell.iso === selectedISO;
          const isToday = cell.iso === hojeISO;
          return `
            <button type="button"
                    class="clue-day-pill ${active ? 'is-selected' : ''} ${isToday ? 'is-today' : ''} ${cell.inMonth ? '' : 'is-outside'}"
                    data-a="selecionarDia"
                    data-id="${cell.iso}"
                    aria-pressed="${active}">
              <span class="clue-day-num">${cell.diaNumero}</span>
              <span class="clue-dot ${hasEvents ? 'has-data' : ''}" aria-hidden="true"></span>
            </button>`;
        }).join('')}
      </div>
    </section>`;
}

export function renderHistoryView(state) {
  const ciclo = getCicloDia(state.diaSelecionado);
  const periodo = state.periodoCiclo || 'dia';
  const eventosPeriodo = [...ciclo.eventos]
    .filter(ev => ev.periodo === periodo)
    .sort((a, b) => a.hora.localeCompare(b.hora));
  const nowMinutes = agora();

  return `
    <section class="history-screen" aria-labelledby="titulo-hist">
      <div class="section-head">
        <div>
          <h2 id="titulo-hist">Histórico Cíclico Diário</h2>
          <p class="section-help">${esc(formatDateLongBR(state.diaSelecionado))}</p>
        </div>
        <button type="button" class="pri btn-inline" data-a="abrirEventoCiclo">+ Adicionar ao ciclo</button>
      </div>

      ${renderClueCalendar(state)}

      <div class="card arc-card">
        ${renderArcSvg(ciclo, periodo)}

        <div class="cycle-quick-add">
          <span class="cycle-quick-label">Atalhos rápidos para este dia:</span>
          <div class="cycle-chips">
            ${Object.entries(CICLO_TIPOS).map(([key, meta]) => `
              <button type="button" class="cycle-chip-btn" data-a="atalhoCiclo" data-id="${key}">
                <span>${meta.icon}</span> ${esc(meta.label)}
              </button>`).join('')}
          </div>
        </div>
      </div>

      <h3>Eventos de ${periodo === 'dia' ? '☀️ Dia' : '🌙 Noite'} (${eventosPeriodo.length})</h3>
      ${eventosPeriodo.length
        ? eventosPeriodo.map(ev => {
            const meta = CICLO_TIPOS[ev.tipo] || { icon: '📌', label: ev.tipo };
            return `
              <article class="card cycle-event-card">
                <div class="cycle-event-head">
                  <span class="cycle-event-icon">${meta.icon}</span>
                  <div>
                    <strong>${esc(ev.hora)} — ${esc(ev.titulo)}</strong>
                    <div class="cycle-event-sub">${esc(meta.label)} • Registrado por ${esc(ev.autor)}</div>
                  </div>
                </div>
                ${ev.detalhe ? `<p class="cycle-event-detail">${esc(ev.detalhe)}</p>` : ''}
              </article>`;
          }).join('')
        : '<div class="card"><p>Nenhum evento registrado neste período do dia. Use <b>+ Adicionar ao ciclo</b> acima.</p></div>'}

      <details class="card audit-details">
        <summary><strong>Auditoria completa e retificações (${state.hist.length})</strong></summary>
        <div class="audit-list">
          ${state.hist.map(h => `
            <div class="audit-item">
              <b>${formatMinutes(h.min)}, ${esc(h.autor)}</b>
              <p>${esc(h.txt)}</p>
              ${h.ret
                ? '<p><b>Retificado.</b> O registro original foi mantido.</p>'
                : h.med != null && nowMinutes - h.min <= 120
                  ? `<button type="button" class="sec btn-compact" data-a="retificar" data-id="${h.id}">Retificar com justificativa</button>`
                  : ''}
            </div>`).join('')}
        </div>
      </details>
    </section>`;
}
