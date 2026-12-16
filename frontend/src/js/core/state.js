import { DEMO } from '../data/mock-data.js';
import { createClock, formatMinutes } from './time.js';

const STORAGE_KEY = 'amparo-v2';

function cloneDemo() {
  return structuredClone(DEMO);
}

function loadInitialState() {
  let parsed = null;
  try {
    parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    parsed = null;
  }

  const state = parsed || cloneDemo();
  if (!Array.isArray(state.perfis)) {
    state.perfis = cloneDemo().perfis;
  }
  return state;
}

export const S = loadInitialState();
export const agora = createClock(S.min);

export function salvar() {
  S.min = agora();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(S));
  } catch {
    // Ignora falha de armazenamento em modo privado restrito
  }
}

export function resetarDemonstracao() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignora erro de armazenamento
  }
  location.reload();
}

export function perfilAtual() {
  return S.perfis.find(p => p.id === S.perfil) || null;
}

export function quem() {
  return perfilAtual()?.nome || 'Visitante';
}

export function ehAdmin() {
  return S.perfil === 'tutor';
}

export function podeEditar(onBlocked) {
  if (S.perfil !== 'visual') return true;
  if (onBlocked) onBlocked('Perfil Visualizador não pode alterar dados.');
  return false;
}

export function registrarLog(txt, extra = {}) {
  S.hist.unshift({
    id: Date.now(),
    min: agora(),
    autor: quem(),
    txt,
    ...extra
  });
}

export function ordenarMeds() {
  return [...S.meds].sort((a, b) => a.hora.localeCompare(b.hora));
}

export function proximoRemedio() {
  return ordenarMeds().find(m => S.doses[m.id]?.st !== 'Tomado') || null;
}

export function textoLembrete() {
  const prox = proximoRemedio();
  if (prox) {
    return `Próximo remédio: ${prox.nome}, ${prox.dose}, horário ${prox.hora}.`;
  }
  const proxAgenda = S.agenda[0];
  return proxAgenda
    ? `Todos os remédios foram confirmados. Próximo compromisso: ${proxAgenda.esp}, ${proxAgenda.data}.`
    : 'Todos os remédios de hoje foram confirmados.';
}

export function horaAtualFormatada() {
  return formatMinutes(agora());
}
