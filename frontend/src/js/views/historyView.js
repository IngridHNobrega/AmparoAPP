import {
  DIAS_SEMANA,
  addDays,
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

function formatShortDayMonth(iso) {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

function getCycleWindowAndEvents(state) {
  const selectedISO = state.diaSelecionado;
  const prevISO = addDays(selectedISO, -1);
  const cicloD = getCicloDia(selectedISO);
  const cicloPrev = getCicloDia(prevISO);
  const periodo = state.periodoCiclo || 'dia';

  if (periodo === 'dia') {
    const startHHMM = cicloD.acordar || '06:30';
    const endHHMM = cicloD.dormir || '22:00';
    const startMin = toMinutes(startHHMM);
    const endMin = Math.max(startMin + 60, toMinutes(endHHMM));

    const eventos = cicloD.eventos
      .filter(ev => {
        const m = toMinutes(ev.hora);
        if (ev.periodo === 'noite' && m < startMin) return false;
        return ev.periodo === 'dia' || (m >= startMin && m <= endMin && ev.tipo !== 'dormir');
      })
      .map(ev => ({
        ...ev,
        sourceIso: selectedISO,
        t: Math.max(0.05, Math.min(0.95, (toMinutes(ev.hora) - startMin) / (endMin - startMin)))
      }))
      .sort((a, b) => a.t - b.t);

    return {
      periodo,
      startHHMM,
      endHHMM,
      startSub: `Acordar (${formatShortDayMonth(selectedISO)})`,
      endSub: `Dormir (${formatShortDayMonth(selectedISO)})`,
      scopeLabel: `Ciclo do dia ${formatShortDayMonth(selectedISO)}`,
      eventos
    };
  }

  // Ciclo noturno: do horário de dormir do dia anterior (D-1) até o despertar do dia selecionado (D)
  const startHHMM = cicloPrev.dormir || '22:00';
  const endHHMM = cicloD.acordar || '06:30';
  const startMin = toMinutes(startHHMM);
  const endMinNextDay = toMinutes(endHHMM) + 24 * 60;
  const span = Math.max(60, endMinNextDay - startMin);

  const prevNightEvents = cicloPrev.eventos
    .filter(ev => {
      const m = toMinutes(ev.hora);
      return ev.tipo === 'dormir' || (m >= startMin && (ev.periodo === 'noite' || m >= 18 * 60));
    })
    .map(ev => {
      const normMin = toMinutes(ev.hora) < 12 * 60 ? toMinutes(ev.hora) + 24 * 60 : toMinutes(ev.hora);
      return {
        ...ev,
        sourceIso: prevISO,
        t: Math.max(0.05, Math.min(0.95, (normMin - startMin) / span))
      };
    });

  const madrugadaEvents = cicloD.eventos
    .filter(ev => {
      const m = toMinutes(ev.hora);
      return m <= toMinutes(endHHMM) && (ev.periodo === 'noite' || ev.tipo === 'acordar' || m < toMinutes(endHHMM));
    })
    .map(ev => {
      const normMin = toMinutes(ev.hora) + 24 * 60;
      return {
        ...ev,
        sourceIso: selectedISO,
        t: Math.max(0.05, Math.min(0.95, (normMin - startMin) / span))
      };
    });

  const eventos = [...prevNightEvents, ...madrugadaEvents].sort((a, b) => a.t - b.t);

  return {
    periodo,
    startHHMM,
    endHHMM,
    startSub: `Dormir (${formatShortDayMonth(prevISO)})`,
    endSub: `Acordar (${formatShortDayMonth(selectedISO)})`,
    scopeLabel: `Madrugada ${formatShortDayMonth(prevISO)} → ${formatShortDayMonth(selectedISO)}`,
    eventos
  };
}

/**
 * Espalha os nós ao longo do arco de 264° para impedir sobreposição de ícones/horários.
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

function renderNapperArc(state, cycleData) {
  const cx = 210;
  const cy = 192;
  const radius = 148;
  const startDeg = 138;
  const sweepDeg = 264;

  const positioned = spreadNodes(cycleData.eventos, 0.115);

  const toXY = (deg, r = radius) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad)
    };
  };

  const pStart = toXY(startDeg);
  const pEnd = toXY(startDeg + sweepDeg);

  // Posição atual aproximada dentro do ciclo ativo
  const nowMin = agora();
  const startMin = toMinutes(cycleData.startHHMM);
  const endRaw = toMinutes(cycleData.endHHMM);
  const endMin = cycleData.periodo === 'noite' ? endRaw + 24 * 60 : Math.max(startMin + 60, endRaw);
  const nowNorm = cycleData.periodo === 'noite' && nowMin < 12 * 60 ? nowMin + 24 * 60 : nowMin;
  const tNow = Math.max(0.02, Math.min(0.98, (nowNorm - startMin) / Math.max(60, endMin - startMin)));
  const pNow = toXY(startDeg + tNow * sweepDeg, radius);

  const nodesSvg = positioned.map(ev => {
    const tipoMeta = CICLO_TIPOS[ev.tipo] || { icon: '📌', cor: '#4DB596', label: ev.tipo };
    const deg = startDeg + ev.tAdj * sweepDeg;
    const pos = toXY(deg, radius);
    const labelPos = toXY(deg, radius + 34);

    return `
      <g class="napper-node" data-a="detalheEvento" data-id="${ev.id}" data-iso="${esc(ev.sourceIso)}"
         role="button" tabindex="0" aria-label="${esc(ev.hora)} - ${esc(ev.titulo)}">
        <circle cx="${pos.x.toFixed(1)}" cy="${pos.y.toFixed(1)}" r="22"
                fill="#0B2E2B" stroke="${tipoMeta.cor}" stroke-width="3.5"/>
        <text x="${pos.x.toFixed(1)}" y="${(pos.y + 7).toFixed(1)}"
              text-anchor="middle" font-size="20">${tipoMeta.icon}</text>
        <text x="${labelPos.x.toFixed(1)}" y="${(labelPos.y + 4).toFixed(1)}"
              text-anchor="middle" font-size="11.5" font-weight="700" fill="#D1FAE5">${esc(ev.hora)}</text>
      </g>`;
  }).join('');

  const medInfo = getNextMedInfo();

  return `
    <div class="napper-arc-stage">
      <div class="napper-scope-pill">${esc(cycleData.scopeLabel)}</div>

      <svg class="napper-arc-svg" viewBox="0 0 420 340" role="img"
           aria-label="${esc(cycleData.scopeLabel)}">
        <!-- Trilha larga em verde sálvia translúcido -->
        <path d="M ${pStart.x.toFixed(1)} ${pStart.y.toFixed(1)} A ${radius} ${radius} 0 1 1 ${pEnd.x.toFixed(1)} ${pEnd.y.toFixed(1)}"
              fill="none"
              stroke="rgba(77, 181, 150, 0.2)"
              stroke-width="26"
              stroke-linecap="round"/>

        <!-- Arco interno ativo -->
        <path d="M ${pStart.x.toFixed(1)} ${pStart.y.toFixed(1)} A ${radius} ${radius} 0 1 1 ${pEnd.x.toFixed(1)} ${pEnd.y.toFixed(1)}"
              fill="none"
              stroke="${cycleData.periodo === 'noite' ? 'rgba(45, 212, 191, 0.42)' : 'rgba(77, 181, 150, 0.48)'}"
              stroke-width="10"
              stroke-linecap="round"/>

        <!-- Marcador âmbar do horário atual -->
        <circle cx="${pNow.x.toFixed(1)}" cy="${pNow.y.toFixed(1)}" r="6" fill="#F59E0B" opacity="0.95"/>

        ${nodesSvg}
      </svg>

      <!-- Centro do arco: Próximo medicamento -->
      <div class="napper-center-readout">
        <span class="napper-eyebrow">${esc(medInfo.eyebrow)}</span>
        <strong class="napper-countdown">${esc(medInfo.main)}</strong>
        <span class="napper-sub">${esc(medInfo.sub)}</span>
      </div>

      <!-- Endpoints Sol (Dia) e Lua (Noite) na base do arco -->
      <div class="napper-endpoints">
        <button type="button"
                class="napper-endpoint-btn ${cycleData.periodo === 'dia' ? 'is-active-sun' : ''}"
                data-a="cicloPeriodo"
                data-id="dia"
                aria-pressed="${cycleData.periodo === 'dia'}">
          <span class="endpoint-circle sun-circle" aria-hidden="true">☀️</span>
          <span class="endpoint-time">${esc(cycleData.startHHMM)}</span>
          <span class="endpoint-label">Dia</span>
        </button>

        <button type="button"
                class="napper-endpoint-btn ${cycleData.periodo === 'noite' ? 'is-active-moon' : ''}"
                data-a="cicloPeriodo"
                data-id="noite"
                aria-pressed="${cycleData.periodo === 'noite'}">
          <span class="endpoint-circle moon-circle" aria-hidden="true">🌙</span>
          <span class="endpoint-time">${esc(cycleData.endHHMM)}</span>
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
  const cycleData = getCycleWindowAndEvents(state);
  const diaKey = getWeekdayKey(state.diaSelecionado);
  const dosesDia = getDosesDia(diaKey);
  const tomadosCount = state.meds.filter(m => dosesDia[m.id]?.st === 'Tomado').length;
  const ultimoSinal = [...cycleData.eventos].reverse().find(e => e.tipo === 'sinais' || e.tipo === 'saude');

  return `
    <section class="napper-history-screen" aria-label="Ciclo diário em meia-lua">
      ${renderWeekStripClue(state)}
      ${state.calendarioAberto ? renderFullScreenCalendarModal(state) : ''}

      <div class="napper-canvas">
        ${renderNapperArc(state, cycleData)}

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
            <span>${cycleData.eventos.length} no ciclo</span>
          </div>
        </div>

        <!-- Botão "+" central inspirado no Napper -->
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
