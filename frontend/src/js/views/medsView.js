import { renderMedCard } from '../components/medCard.js';
import { isSpeaking } from '../core/speech.js';
import { agora, ehAdmin, ordenarMeds, proximoRemedio } from '../core/state.js';

export function renderMedsView(state) {
  const ordered = ordenarMeds();
  const nextMed = proximoRemedio();
  const nowMinutes = agora();
  const isAdmin = ehAdmin();
  const speaking = isSpeaking();

  const pendentes = ordered.filter(m => state.doses[m.id]?.st !== 'Tomado');
  const concluidos = ordered.filter(m => state.doses[m.id]?.st === 'Tomado');

  return `
    <h2>Remédios de hoje</h2>
    ${state.modo ? `
      <button type="button" class="speech-btn ${speaking ? 'is-speaking' : ''}" data-a="ouvir">
        ${speaking ? '⏹️ Parar Leitura' : '🔊 Ouvir Lembrete'}
      </button>` : ''}

    ${pendentes.length
      ? pendentes.map(m => renderMedCard(m, {
        dose: state.doses[m.id],
        nowMinutes,
        perfilId: state.perfil,
        isAdmin,
        isNext: nextMed?.id === m.id
      })).join('')
      : '<div class="card ok"><h3>Tudo em dia!</h3><p>Todos os medicamentos de hoje foram confirmados.</p></div>'}

    ${concluidos.length ? `
      <h2 class="section-subtitle">Já tomados hoje (${concluidos.length})</h2>
      ${concluidos.map(m => renderMedCard(m, {
        dose: state.doses[m.id],
        nowMinutes,
        perfilId: state.perfil,
        isAdmin
      })).join('')}` : ''}

    ${state.perfil !== 'idoso' ? `
      <button type="button" class="pri" data-a="abrirCadastro">+ Cadastrar novo medicamento</button>` : ''}`;
}
