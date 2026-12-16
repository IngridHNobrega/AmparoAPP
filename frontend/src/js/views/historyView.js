import {
  DIAS_SEMANA,
  formatMonthYearBR,
  getMonthGrid,
  getWeekDays,
  getWeekdayKey,
  parseISODate,
  toISODate
} from '../core/calendar.js';
import { agora, getCicloDia, getDosesDia, proximoRemedioHoje } from '../core/state.js';
import { toMinutes } from '../core/time.js';
import { esc } from '../core/utils.js';
import { CICLO_TIPOS } from '../data/mock-data.js';

function getProgressForEvent(hora, periodo, acordar, dormir) {
  const m = toMinutes(hora);

  if (periodo === 'dia') {
    const start = toMinutes(acordar || '06:30');
    const end = Math.max(start + 60, toMinutes(dormir || '22:00'));
    return Math.max(0.05, Math.min(0.95, (m - start) / (end - start)));
  }

  const nightStart = 18 * 60;
  const wakeNextDay = toMinutes(acordar || '06:30') + 24 * 60;
  const normalized = m < 12 * 60 ? m + 24 * 60 : m;
  return Math.max(0.05, Math.min(0.95, (normalized - nightStart) / (wakeNextDay - nightStart)));
}

/**
 * Espalha os nós ao longo do arco de 260° para impedir sobreposição de ícones/horários.
 */
function spreadNodes(items, minGap = 0.115) {
  if (!items.length) return [];
  const placed = items.map(item => ({ ...item, tAdj: item.t }));

  for (let i = 1; i < placed.length; i += 1) {
    if (placed[i].tAdj - placed[i - 1].tAdj < minGap) {
      placed[i].tAdj = placed[i - 1].tAdj + minGap;
    }
  }

  const overflow = placed[placed.length - 1].tAdj - 0.95;
  if (overflow > 0) {
    for (let i = placed.length - 1; i >= 0; i -= 1) {
      placed[i].tAdj = Math.max(0.05, placed[i].tAdj - overflow);
      if (i > 0 && placed[i].tAdj - placed[i - 1].tAdj < minGap) {
        placed[i - 1].tAdj = placed[i].tAdj - minGap;
      }
    }
  }

  return placed.map(item => ({
    ...item,
    tAdj: Math.max(0.05, Math.min(0.95, item.tAdj))
  }));
}

function formatDuration(diffMinutes) {
  const abs = Math.abs(diffMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  if (h > 0 && m > 0) return `${h}h ${m} min`;
  if (h > 0) return `${h} h`;
  return `${m} min`;
}

function getNextMedInfo() {
  const prox = proximoRemedioHoje();
  if (!prox) {
    return {
      eyebrow: 'Medicamentos de hoje',
      main: 'Tudo ok',
      sub: 'Todas as doses confirmadas'
    };
  }

  const diff = toMinutes(prox.hora) - agora();
  if (diff >= 0) {
    return {
      eyebrow: 'Próximo medicamento em',
      main: formatDuration(diff),
      sub: `Aprox. ${prox.hora} • ${prox.nome}`
    };
  }

  return {
    eyebrow: 'Medicamento atrasado há',
    main: formatDuration(diff),
    sub: `Previsto ${prox.hora} • ${prox.nome}`
  };
}

function renderNapperArc(state, ciclo, periodo) {
  const cx = 210;
  const cy = 205;
  const radius = 158;
  const startDeg = 138; // Bottom-left em SVG (y para baixo)
  const sweepDeg = 264; // Arco de 264° passando pelo topo até bottom-right

  const eventosPeriodo = [...ciclo.eventos]
    .filter(ev => ev.periodo === periodo)
    .sort((a, b) => a.hora.localeCompare(b.hora))
    .map(ev => ({
      ...ev,
      t: getProgressForEvent(ev.hora, periodo, ciclo.acordar, ciclo.dormir)
    }));

  const positioned = spreadNodes(eventosPeriodo, 0.11);

  const toXY = (deg, r = radius) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad)
    };
  };

  const pStart = toXY(startDeg);
  const pEnd = toXY(startDeg + sweepDeg);

  // Marcador do horário atual ao longo do arco
  const nowMin = agora();
  const nowHHMM = `${String(Math.floor(nowMin / 60) % 24).padStart(2, '0')}:${String(nowMin % 60).padStart(2, '0')}`;
  const tNow = getProgressForEvent(nowHHMM, periodo, ciclo.acordar, ciclo.dormir);
  const pNow = toXY(startDeg + tNow * sweepDeg, radius);

  const nodesSvg = positioned.map(ev => {
    const tipoMeta = CICLO_TIPOS[ev.tipo] || { icon: '📌', cor: '#818CF8', label: ev.tipo };
    const deg = startDeg + ev.tAdj * sweepDeg;
    const pos = toXY(deg, radius);
    const labelPos = toXY(deg, radius + 34);

    return `
      <g class="napper-node" data-a="detalheEvento" data-id="${ev.id}" role="button" tabindex="0"
         aria-label="${esc(ev.hora)} - ${esc(ev.titulo)}">
        <circle cx="${pos.x.toFixed(1)}" cy="${pos.y.toFixed(1)}" r="22"
                fill="#1D1942" stroke="${tipoMeta.cor}" stroke-width="3.5"/>
        <text x="${pos.x.toFixed(1)}" y="${(pos.y + 7).toFixed(1)}"
              text-anchor="middle" font-size="20">${tipoMeta.icon}</text>
        <text x="${labelPos.x.toFixed(1)}" y="${(labelPos.y + 4).toFixed(1)}"
              text-anchor="middle" font-size="11.5" font-weight="700" fill="#CBD5E1">${esc(ev.hora)}</text>
      </g>`;
  }).join('');

  const medInfo = getNextMedInfo();
  const wakeTime = ciclo.acordar || '06:30';
  const sleepTime = ciclo.dormir || '22:00';

  return `
    <div class="napper-arc-stage">
      <svg class="napper-arc-svg" viewBox="0 0 420 390" role="img"
           aria-label="Ciclo em arco do dia ${esc(state.diaSelecionado)}">
        <!-- Trilha larga inspirada no Napper -->
        <path d="M ${pStart.x.toFixed(1)} ${pStart.y.toFixed(1)} A ${radius} ${radius} 0 1 1 ${pEnd.x.toFixed(1)} ${pEnd.y.toFixed(1)}"
              fill="none"
              stroke="rgba(165, 180, 252, 0.16)"
              stroke-width="26"
              stroke-linecap="round"/>

        <!-- Progresso até o momento atual -->
        <path d="M ${pStart.x.toFixed(1)} ${pStart.y.toFixed(1)} A ${radius} ${radius} 0 1 1 ${pEnd.x.toFixed(1)} ${pEnd.y.toFixed(1)}"
              fill="none"
              stroke="${periodo === 'noite' ? 'rgba(129, 140, 248, 0.42)' : 'rgba(99, 102, 241, 0.35)'}"
              stroke-width="10"
              stroke-linecap="round"/>

        <!-- Indicador sutil do horário atual -->
        <circle cx="${pNow.x.toFixed(1)}" cy="${pNow.y.toFixed(1)}" r="6" fill="#FDE68A" opacity="0.9"/>

        ${nodesSvg}
      </svg>

      <!-- Centro do arco: Próximo medicamento em XX min -->
      <div class="napper-center-readout">
        <span class="napper-eyebrow">${esc(medInfo.eyebrow)}</span>
        <strong class="napper-countdown">${esc(medInfo.main)}</strong>
        <span class="napper-sub">${esc(medInfo.sub)}</span>
      </div>

      <!-- Endpoints Sol (Dia) e Lua (Noite) na base do arco -->
      <div class="napper-endpoints">
        <button type="button"
                class="napper-endpoint-btn ${periodo === 'dia' ? 'is-active-sun' : ''}"
                data-a="cicloPeriodo"
                data-id="dia"
                aria-pressed="${periodo === 'dia'}">
          <span class="endpoint-circle sun-circle" aria-hidden="true">☀️</span>
          <span class="endpoint-time">${esc(wakeTime)}</span>
          <span class="endpoint-label">Dia</span>
        </button>

        <button type="button"
                class="napper-endpoint-btn ${periodo === 'noite' ? 'is-active-moon' : ''}"
                data-a="cicloPeriodo"
                data-id="noite"
                aria-pressed="${periodo === 'noite'}">
          <span class="endpoint-circle moon-circle" aria-hidden="true">🌙</span>
          <span class="endpoint-time">${esc(sleepTime)}</span>
          <span class="endpoint-label">Noite</span>
        </button>
      </div>
    </div>`;
}

function renderWeekStripClue(state) {
  const selectedISO = state.diaSelecionado;
  const hojeISO = toISODate(new Date());
  const selectedDt = parseISODate(selectedISO);
  const weekDays = getWeekDays(selectedISO);

  return `
    <div class="clue-strip-wrap">
      <div class="clue-month-clickable" data-a="toggleCalendario" role="button" tabindex="0"
           aria-label="Abrir calendário completo do mês">
        <span>${esc(formatMonthYearBR(selectedDt.getFullYear(), selectedDt.getMonth()))}</span>
      </div>

      <div class="clue-week-strip napper-week-strip">
        ${weekDays.map(d => {
          const hasEvents = Boolean(state.ciclosPorDia[d.iso]?.eventos?.length);
          const active = d.iso === selectedISO;
          const isToday = d.iso === hojeISO;
          return `
            <button type="button"
                    class="clue-day-pill napper-day-pill ${active ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}"
                    data-a="selecionarDia"
                    data-id="${d.iso}"
                    aria-pressed="${active}">
              <span class="clue-day-name">${esc(d.curto)}</span>
              <span class="clue-day-num">${d.diaNumero}</span>
              <span class="clue-dot ${hasEvents ? 'has-data' : ''}" aria-hidden="true"></span>
            </button>`;
        }).join('')}
      </div>
    </div>`;
}

function renderFullScreenCalendarModal(state) {
  const selectedISO = state.diaSelecionado;
  const hojeISO = toISODate(new Date());
  const selectedDt = parseISODate(selectedISO);
  const viewYear = state.calMesAno?.year ?? selectedDt.getFullYear();
  const viewMonth = state.calMesAno?.month ?? selectedDt.getMonth();
  const cells = getMonthGrid(viewYear, viewMonth);

  return `
    <div class="clue-fullscreen-overlay" role="dialog" aria-modal="true" aria-label="Calendário completo do mês">
      <div class="clue-fullscreen-head">
        <button type="button" class="btn-inline sec" data-a="mudarMes" data-id="-1" aria-label="Mês anterior">◀</button>
        <strong class="clue-month-label">${esc(formatMonthYearBR(viewYear, viewMonth))}</strong>
        <button type="button" class="btn-inline sec" data-a="mudarMes" data-id="1" aria-label="Próximo mês">▶</button>
        <button type="button" class="btn-inline pri" data-a="toggleCalendario" aria-label="Fechar calendário">✕</button>
      </div>

      <div class="clue-weekdays">
        ${DIAS_SEMANA.map(d => `<span>${esc(d.curto)}</span>`).join('')}
      </div>

      <div class="clue-month-grid clue-fullscreen-grid">
        ${cells.map(cell => {
          const evCount = state.ciclosPorDia[cell.iso]?.eventos?.length || 0;
          const active = cell.iso === selectedISO;
          const isToday = cell.iso === hojeISO;
          return `
            <button type="button"
                    class="clue-day-pill clue-full-cell ${active ? 'is-selected' : ''} ${isToday ? 'is-today' : ''} ${cell.inMonth ? '' : 'is-outside'}"
                    data-a="selecionarDia"
                    data-id="${cell.iso}"
                    aria-pressed="${active}">
              <span class="clue-day-num">${cell.diaNumero}</span>
              <span class="clue-dot ${evCount ? 'has-data' : ''}" aria-hidden="true"></span>
            </button>`;
        }).join('')}
      </div>
    </div>`;
}

export function renderHistoryView(state) {
  const ciclo = getCicloDia(state.diaSelecionado);
  const periodo = state.periodoCiclo || 'dia';

  const diaKey = getWeekdayKey(state.diaSelecionado);
  const dosesDia = getDosesDia(diaKey);
  const tomadosCount = state.meds.filter(m => dosesDia[m.id]?.st === 'Tomado').length;
  const totalEventosDia = ciclo.eventos.length;
  const ultimoSinal = [...ciclo.eventos].reverse().find(e => e.tipo === 'sinais' || e.tipo === 'saude');

  return `
    <section class="napper-history-screen" aria-label="Ciclo diário em meia-lua">
      ${renderWeekStripClue(state)}
      ${state.calendarioAberto ? renderFullScreenCalendarModal(state) : ''}

      <div class="napper-canvas">
        ${renderNapperArc(state, ciclo, periodo)}

        <!-- 3 indicadores circulares compactos inspirados no Napper -->
        <div class="napper-mini-metrics">
          <div class="napper-metric-item">
            <span class="napper-metric-circle" aria-hidden="true">💊</span>
            <span>${tomadosCount}/${state.meds.length} doses</span>
          </div>
          <div class="napper-metric-item">
            <span class="napper-metric-circle" aria-hidden="true">🩺</span>
            <span>${ultimoSinal ? esc(ultimoSinal.hora) : 'Sem sinal'}</span>
          </div>
          <div class="napper-metric-item">
            <span class="napper-metric-circle" aria-hidden="true">🗓️</span>
            <span>${totalEventosDia} no ciclo</span>
          </div>
        </div>

        <!-- Botão "+" central inspirado no Napper para adicionar eventos iguais aos da Rotina -->
        <div class="napper-plus-wrap">
          <button type="button"
                  class="napper-plus-btn"
                  data-a="abrirEventoCiclo"
                  aria-label="Adicionar evento ao ciclo e à rotina">
            +
          </button>
        </div>
      </div>
    </section>`;
}
