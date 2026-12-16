import { getWeekdayKey, toISODate } from '../core/calendar.js';
import { isSpeaking } from '../core/speech.js';
import { getCicloDia, getDosesDia, ordenarMeds, proximoRemedioHoje } from '../core/state.js';
import { esc } from '../core/utils.js';

export function renderHomeView(state, perfil) {
  const hojeISO = toISODate(new Date());
  const hojeKey = getWeekdayKey(hojeISO);
  const dosesHoje = getDosesDia(hojeKey);
  const meds = ordenarMeds();
  const tomados = meds.filter(m => dosesHoje[m.id]?.st === 'Tomado').length;
  const proxMed = proximoRemedioHoje();

  const tarefasConcluidas = state.tarefas.filter(t => t.status === 'Concluído').length;
  const proxTarefa = state.tarefas.find(t => t.status !== 'Concluído');

  const cicloHoje = getCicloDia(hojeISO);
  const speaking = isSpeaking();

  return `
    <section class="home-hub" aria-labelledby="titulo-home">
      <div class="home-welcome">
        <h1 id="titulo-home">Olá, ${esc(perfil.nome)}!</h1>
        <p>Escolha uma área para acompanhar o cuidado de hoje:</p>
      </div>

      ${state.modo ? `
        <button type="button" class="speech-btn ${speaking ? 'is-speaking' : ''}" data-a="ouvir">
          ${speaking ? '⏹️ Parar Leitura do Lembrete' : '🔊 Ouvir Lembrete do Próximo Remédio'}
        </button>` : ''}

      <div class="bento-grid" role="navigation" aria-label="Atalhos principais">
        <button type="button" class="quad-card quad-remedios" data-a="aba" data-id="hoje">
          <span class="quad-icon" aria-hidden="true">💊</span>
          <strong class="quad-title">Remédios</strong>
          <span class="quad-meta">${tomados} de ${meds.length} tomados hoje</span>
          <span class="quad-sub">${proxMed ? `Próximo: ${esc(proxMed.hora)} (${esc(proxMed.nome)})` : 'Tudo confirmado hoje!'}</span>
        </button>

        <button type="button" class="quad-card quad-rotina" data-a="aba" data-id="rotina">
          <span class="quad-icon" aria-hidden="true">✅</span>
          <strong class="quad-title">Rotina</strong>
          <span class="quad-meta">${tarefasConcluidas} de ${state.tarefas.length} tarefas</span>
          <span class="quad-sub">${proxTarefa ? `Às ${esc(proxTarefa.hora)}: ${esc(proxTarefa.cat)}` : 'Rotina do dia concluída'}</span>
        </button>

        <button type="button" class="quad-card quad-historico" data-a="aba" data-id="hist">
          <span class="quad-icon" aria-hidden="true">🌓</span>
          <strong class="quad-title">Histórico</strong>
          <span class="quad-meta">${cicloHoje.eventos.length} eventos no ciclo</span>
          <span class="quad-sub">Linha do tempo Dia e Noite</span>
        </button>

        <button type="button" class="quad-card quad-ficha" data-a="aba" data-id="familia">
          <span class="quad-icon" aria-hidden="true">🪪</span>
          <strong class="quad-title">Ficha</strong>
          <span class="quad-meta">Dados clínicos e QR Code</span>
          <span class="quad-sub">Alergias, SUS e contatos</span>
        </button>
      </div>
    </section>`;
}
