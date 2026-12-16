import { renderHeader } from './components/header.js';
import { isModalOpen, openModal } from './components/modal.js';
import { clearToast, showToast } from './components/toast.js';
import { renderClinicalSummaryCard } from './components/userCard.js';
import { detectAllergy } from './core/allergy.js';
import { checkBackendHealth } from './core/api.js';
import { speakText, stopSpeech } from './core/speech.js';
import {
  S,
  ehAdmin,
  horaAtualFormatada,
  perfilAtual,
  podeEditar,
  quem,
  registrarLog,
  resetarDemonstracao,
  salvar,
  textoLembrete
} from './core/state.js';
import { $, esc } from './core/utils.js';
import { renderHistoryView } from './views/historyView.js';
import { renderMedsView } from './views/medsView.js';
import { renderProfileRecordView } from './views/profileRecordView.js';
import { renderProfileSelectView } from './views/profileSelectView.js';
import { renderRoutineView } from './views/routineView.js';

let backendOnline = false;

const VIEWS = {
  hoje: () => renderMedsView(S),
  rotina: () => renderRoutineView(S),
  hist: () => renderHistoryView(S),
  familia: p => renderProfileRecordView(S, p)
};

function render() {
  const perfil = perfilAtual();
  const app = $('#app');
  const footer = $('#app-footer');
  const header = $('#app-header');

  if (!perfil) {
    document.body.classList.remove('modo-idoso');
    app.classList.add('modo-selecao');
    footer.classList.add('oculto');
    header.classList.add('header-selecao');
    $('#topo').innerHTML = '';
    $('#relogio').textContent = `Horário da demonstração: ${horaAtualFormatada()}`;
    $('#tela').innerHTML = renderProfileSelectView(S.perfis, backendOnline);
    salvar();
    return;
  }

  app.classList.remove('modo-selecao');
  footer.classList.remove('oculto');
  header.classList.remove('header-selecao');
  document.body.classList.toggle('modo-idoso', Boolean(S.modo));

  const hora = horaAtualFormatada();
  $('#topo').innerHTML = renderHeader(perfil, S, hora, backendOnline);
  $('#relogio').textContent = '';

  const abas = S.perfil === 'idoso'
    ? [['hoje', '💊 Remédios'], ['rotina', '✅ Rotina'], ['familia', '🪪 Minha Ficha']]
    : [['hoje', '💊 Remédios'], ['rotina', '✅ Rotina'], ['hist', '🕘 Histórico'], ['familia', '📋 Ficha']];

  if (!abas.some(([key]) => key === S.aba)) {
    S.aba = 'hoje';
  }

  $('nav').innerHTML = abas.map(([key, label]) => `
    <button type="button" data-a="aba" data-id="${key}" ${key === S.aba ? 'aria-current="page"' : ''}>
      ${label}
    </button>`).join('');

  $('#tela').innerHTML = VIEWS[S.aba](perfil);
  salvar();
}

function registrarDose(id, status, motivo) {
  const med = S.meds.find(item => item.id == id);
  if (!med) return;

  const doseAtual = S.doses[id];
  if (doseAtual?.st === 'Tomado') {
    showToast(`Medicamento já administrado por ${doseAtual.por} às ${doseAtual.h}`);
    return;
  }

  const horario = horaAtualFormatada();
  S.doses[id] = { st: status, motivo, por: quem(), h: horario };
  registrarLog(`${status}: ${med.nome} ${med.dose} (${med.hora}). ${motivo || ''}`, { med: Number(id) });

  const dicaCorrecao = S.perfil === 'idoso' ? ' (perfil do cuidador)' : '';
  showToast(`${status}: ${med.nome} ${med.dose}, às ${horario}. Para corrigir, use Retificar no Histórico${dicaCorrecao}.`, status === 'Tomado' ? 'ok' : 'aviso');
}

function abrirModalCadastro() {
  const campos = [
    ['nome', 'Nome do medicamento', 'Ex.: Paracetamol'],
    ['principio', 'Princípio ativo', 'Ex.: Paracetamol'],
    ['dose', 'Dosagem', 'Ex.: 500 mg'],
    ['via', 'Via de uso', 'Ex.: Oral'],
    ['dur', 'Duração', 'Ex.: 7 dias ou Contínuo'],
    ['cor', 'Aparência física', 'Ex.: comprimido branco']
  ];

  openModal(
    `<h2>Cadastrar medicamento</h2>
     ${campos.map(([id, label, ph]) => `
       <label>${label}<input id="f-${id}" placeholder="${ph}"></label>`).join('')}
     <label>Horário<input id="f-hora" type="time"></label>
     <label class="checkbox-label"><input id="f-critico" type="checkbox">Uso contínuo ou crítico</label>`,
    () => {
      const val = id => $(`#f-${id}`).value.trim();
      if (!val('nome') || !val('principio') || !val('dose') || !val('hora')) {
        showToast('Preencha nome, princípio ativo, dosagem e horário.');
        return false;
      }

      const med = {
        id: Date.now(),
        critico: $('#f-critico').checked,
        nome: val('nome'),
        principio: val('principio'),
        dose: val('dose'),
        via: val('via') || 'Oral',
        dur: val('dur') || 'Uso conforme orientação',
        cor: val('cor') || 'comprimido',
        hora: val('hora')
      };

      if (med.critico && !ehAdmin()) {
        showToast('Só o Administrador Familiar altera medicamentos de uso contínuo.');
        return false;
      }

      const alergia = detectAllergy(med.nome, med.principio, S.idoso.alergias);
      const gravar = () => {
        S.meds.push(med);
        registrarLog(`Cadastrado: ${med.nome} ${med.dose}${alergia ? ` com ciência da alergia a ${alergia}` : ''}`);
        showToast('Medicamento salvo.', 'ok');
        render();
      };

      if (alergia) {
        openModal(
          `<div class="card alerta" role="alert">
             <h2>Alerta de alergia: ${esc(alergia)}</h2>
             <p>A ficha de Dona Helena registra essa alergia. Confirme com um profissional de saúde antes de usar.</p>
             <label class="checkbox-label"><input type="checkbox" id="ciente">Estou ciente e assumo o registro</label>
           </div>`,
          () => {
            if (!$('#ciente').checked) return false;
            gravar();
          }
        );
        return 'swap';
      }

      gravar();
      return true;
    },
    'Salvar medicamento'
  );
}

const ACOES = {
  entrar: id => {
    const p = S.perfis.find(item => item.id === id);
    if (!p) return;
    stopSpeech();
    S.perfil = p.id;
    S.modo = Boolean(p.modoIdosoPadrao);
    S.aba = 'hoje';
    clearToast();
  },
  trocarPerfil: () => {
    stopSpeech();
    S.perfil = null;
    clearToast();
  },
  aba: id => {
    S.aba = id;
  },
  fechaToast: () => {
    clearToast();
    return 'manter';
  },
  ouvir: () => {
    speakText(textoLembrete(), {
      onUnsupported: () => showToast('Este navegador não tem leitura por voz.'),
      onStateChange: () => render()
    });
    return 'manter';
  },
  tomar: id => podeEditar(showToast) && registrarDose(id, 'Tomado'),
  adiar: id => podeEditar(showToast) && openModal(
    `<h2>Adiar medicamento</h2>
     <p>Deseja registrar o adiamento desta dose? O horário continuará pendente para acompanhamento.</p>
     <label>Motivo (opcional)<input id="motivo-adiar" placeholder="Ex.: aguardando alimentação"></label>`,
    () => {
      const motivo = $('#motivo-adiar').value.trim();
      registrarDose(id, 'Adiado', motivo);
      render();
    },
    'Confirmar adiamento'
  ),
  nao: id => podeEditar(showToast) && openModal(
    `<h2>Não administrado</h2>
     <label>Justificativa obrigatória<textarea id="just" rows="3" placeholder="Descreva o motivo"></textarea></label>`,
    () => {
      const j = $('#just').value.trim();
      if (!j) return false;
      registrarDose(id, 'Não administrado', j);
      render();
    }
  ),
  excluir: id => openModal(
    '<h2>Excluir medicamento</h2><p>Excluir este medicamento? O histórico de registros será mantido.</p>',
    () => {
      const m = S.meds.find(x => x.id == id);
      if (!m) return;
      S.meds = S.meds.filter(x => x !== m);
      registrarLog(`Medicamento excluído: ${m.nome}`);
      render();
    }
  ),
  abrirCadastro: () => podeEditar(showToast) && abrirModalCadastro(),
  tarefa: id => {
    if (!podeEditar(showToast)) return;
    const t = S.tarefas[id];
    if (!t) return;
    t.status = t.status === 'Pendente' ? 'Em andamento' : 'Concluído';
    registrarLog(`${t.txt}: ${t.status}`);
  },
  sinais: () => {
    if (!podeEditar(showToast)) return;
    const pa = $('#pa').value.trim();
    const gl = $('#gl').value.trim();
    if (!pa && !gl) {
      showToast('Informe a pressão arterial ou a glicemia.');
      return;
    }
    const valor = [pa && `Pressão ${pa}`, gl && `glicemia ${gl} mg/dL`].filter(Boolean).join(', ');
    S.sinais.push({ quando: `Hoje ${horaAtualFormatada()}`, v: valor });
    registrarLog(valor);
    showToast(`Registrado: ${valor}`, 'ok');
  },
  retificar: id => podeEditar(showToast) && openModal(
    `<h2>Retificar registro</h2>
     <label>Justificativa da retificação<textarea id="just" rows="3"></textarea></label>`,
    () => {
      const j = $('#just').value.trim();
      if (!j) return false;
      const h = S.hist.find(item => item.id == id);
      if (!h) return;
      h.ret = true;
      if (!S.hist.some(x => x.med === h.med && x.id > h.id && !x.ret)) {
        delete S.doses[h.med];
      }
      registrarLog(`Retificação de "${h.txt}" Motivo: ${j}`);
      render();
    }
  ),
  imprimir: () => window.print(),
  link: () => {
    S.link = Math.random().toString(36).slice(2, 8);
  },
  revogar: () => {
    S.link = null;
  },
  titular: idx => {
    const r = S.rede[idx];
    if (!r) return;
    r.papel = 'Administrador';
    registrarLog(`${r.nome} agora é Administrador`);
  },
  remover: idx => {
    const r = S.rede[idx];
    if (!r) return;
    if (r.papel === 'Administrador' && S.rede.filter(x => x.papel === 'Administrador').length < 2) {
      showToast('Não é possível remover o único Administrador. Transfira a titularidade antes.');
      return;
    }
    openModal(`<p>Remover ${esc(r.nome)} da rede?</p>`, () => {
      S.rede.splice(idx, 1);
      registrarLog(`${r.nome} removido da rede`);
      render();
    });
  },
  modo: () => {
    S.modo = !S.modo;
  },
  sos: () => openModal(
    `<h2>Emergência</h2>
     <a class="btn sos" href="tel:192">Ligar SAMU 192</a>
     <a class="btn" href="tel:193">Ligar Bombeiros 193</a>
     <a class="btn" href="tel:+5561900000001">Ligar para Carlos (número fictício)</a>
     ${renderClinicalSummaryCard(S.idoso)}`
  ),
  restaurar: () => openModal(
    '<h2>Restaurar demonstração</h2><p>Todos os registros simulados voltarão ao estado inicial do MVP.</p>',
    () => resetarDemonstracao()
  )
};

document.addEventListener('click', event => {
  const btn = event.target.closest('[data-a]');
  if (!btn) return;
  const action = btn.dataset.a;
  if (!ACOES[action]) return;
  if (ACOES[action](btn.dataset.id) === 'manter') return;
  if (!isModalOpen() && action !== 'imprimir') {
    render();
  }
});

document.addEventListener('change', event => {
  const target = event.target;
  if (target.id === 'periodo') {
    S.periodo = Number(target.value);
  } else if (target.dataset.resp) {
    S.tarefas[target.dataset.resp].resp = target.value;
    registrarLog(`Tarefa atribuída a ${target.value}`);
  } else {
    return;
  }
  render();
});

render();

checkBackendHealth().then(online => {
  backendOnline = online;
  if (online) render();
});
