import { renderHeader } from './components/header.js';
import { closeModal, isModalOpen, openModal } from './components/modal.js';
import { buildClinicalQrPayload, downloadQrCanvas, drawQrOnCanvas } from './components/qrCodeCard.js';
import { clearToast, showToast } from './components/toast.js';
import { renderClinicalSummaryCard } from './components/userCard.js';
import { detectAllergy } from './core/allergy.js';
import { checkBackendHealth } from './core/api.js';
import { DIAS_SEMANA, addDays, getWeekdayKey, parseISODate, toISODate } from './core/calendar.js';
import { speakText, stopSpeech } from './core/speech.js';
import {
  S,
  ehAdmin,
  getCicloDia,
  getDosesDia,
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
import { CICLO_TIPOS } from './data/mock-data.js';
import { renderHistoryView } from './views/historyView.js';
import { renderHomeView } from './views/homeView.js';
import { renderMedsView } from './views/medsView.js';
import { renderProfileRecordView } from './views/profileRecordView.js';
import { renderProfileSelectView } from './views/profileSelectView.js';
import { renderRoutineView } from './views/routineView.js';

let backendOnline = false;

const VIEWS = {
  inicio: p => renderHomeView(S, p),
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
    app.classList.remove('modo-napper');
    app.classList.add('modo-selecao');
    footer.classList.add('oculto');
    footer.classList.remove('footer-napper');
    header.classList.remove('header-napper');
    header.classList.add('header-selecao');
    $('#topo').innerHTML = '';
    $('#relogio').textContent = `Horário da demonstração: ${horaAtualFormatada()}`;
    $('#tela').innerHTML = renderProfileSelectView(S.perfis, backendOnline);
    salvar();
    return;
  }

  app.classList.remove('modo-selecao');
  app.classList.toggle('modo-napper', S.aba === 'hist');
  footer.classList.remove('oculto');
  footer.classList.toggle('footer-napper', S.aba === 'hist');
  header.classList.remove('header-selecao');
  header.classList.toggle('header-napper', S.aba === 'hist');
  document.body.classList.toggle('modo-idoso', Boolean(S.modo));

  const hora = horaAtualFormatada();
  $('#topo').innerHTML = renderHeader(perfil, S, hora, backendOnline);
  $('#relogio').textContent = '';

  const abas = [
    ['hoje', '💊 Remédios'],
    ['rotina', '✅ Rotina'],
    ['hist', '🌓 Histórico'],
    ['familia', '🪪 Ficha']
  ];

  if (!VIEWS[S.aba]) {
    S.aba = 'inicio';
  }

  $('nav').innerHTML = abas.map(([key, label]) => `
    <button type="button" data-a="aba" data-id="${key}" ${key === S.aba ? 'aria-current="page"' : ''}>
      ${label}
    </button>`).join('');

  $('#tela').innerHTML = VIEWS[S.aba](perfil);

  if (S.aba === 'familia') {
    const canvas = $('#ficha-qrcode-canvas');
    drawQrOnCanvas(canvas, buildClinicalQrPayload(S.idoso, S.meds));
  }

  salvar();
}

function registrarDoseSemana(diaKey, medId, status, motivo = '') {
  const med = S.meds.find(item => item.id == medId);
  if (!med) return;

  const dosesDia = getDosesDia(diaKey);
  const horario = horaAtualFormatada();
  dosesDia[medId] = { st: status, motivo, por: quem(), h: horario };

  const diaMeta = DIAS_SEMANA.find(d => d.key === diaKey);
  const nomeDia = diaMeta ? diaMeta.nome : diaKey;
  registrarLog(`${status} (${nomeDia}): ${med.nome} ${med.dose} (${med.hora}). ${motivo}`.trim(), { med: Number(medId) });

  // Se for o dia de hoje e marcado como Tomado, espelha no ciclo em meia-lua de hoje
  const hojeISO = toISODate(new Date());
  if (status === 'Tomado' && diaKey === getWeekdayKey(hojeISO)) {
    const ciclo = getCicloDia(hojeISO);
    const hNum = Number(horario.slice(0, 2));
    ciclo.eventos.push({
      id: Date.now(),
      hora: horario,
      periodo: hNum >= 18 || hNum < 6 ? 'noite' : 'dia',
      tipo: 'remedio',
      titulo: `${med.nome} ${med.dose}`,
      detalhe: 'Confirmado na grade semanal de remédios',
      autor: quem()
    });
  }

  showToast(`${status}: ${med.nome} (${nomeDia}) às ${horario}.`, status === 'Tomado' ? 'ok' : 'aviso');
}

function abrirOpcoesMedicamento(diaKey, medId) {
  const med = S.meds.find(item => item.id == medId);
  if (!med) return;

  const diaMeta = DIAS_SEMANA.find(d => d.key === diaKey);
  const dosesDia = getDosesDia(diaKey);
  const doseAtual = dosesDia[medId];

  openModal(
    `<h2>${esc(med.icone || '💊')} ${esc(med.nome)} ${esc(med.dose)}</h2>
     <p><strong>${esc(diaMeta?.nome || diaKey)}</strong> • Horário previsto: <strong>${esc(med.hora)}</strong></p>
     <p>${esc(med.via)}, ${esc(med.cor)}.</p>
     ${doseAtual ? `<div class="card ${doseAtual.st === 'Tomado' ? 'ok' : 'aviso'}">Situação atual: <b>${esc(doseAtual.st)}</b> por ${esc(doseAtual.por)} às ${esc(doseAtual.h)} ${doseAtual.motivo ? `— ${esc(doseAtual.motivo)}` : ''}</div>` : ''}
     <div class="modal-stack">
       <button type="button" class="pri" id="opt-tomado">✓ Marcar como Tomado (Verde)</button>
       <button type="button" class="sec" id="opt-adiar">⏸️ Adiar administração</button>
       <button type="button" class="sec" id="opt-nao">✕ Não administrado (com motivo)</button>
       ${doseAtual ? '<button type="button" class="sec" id="opt-desfazer">↩️ Voltar para Pendente</button>' : ''}
       ${ehAdmin() ? '<button type="button" class="sec" id="opt-excluir">🗑️ Excluir medicamento da semana</button>' : ''}
     </div>`
  );

  $('#opt-tomado').onclick = () => {
    if (!podeEditar(showToast)) return;
    registrarDoseSemana(diaKey, medId, 'Tomado');
    $('#dlg').close();
    render();
  };

  $('#opt-adiar').onclick = () => {
    if (!podeEditar(showToast)) return;
    registrarDoseSemana(diaKey, medId, 'Adiado', 'Adiado pelo usuário');
    $('#dlg').close();
    render();
  };

  $('#opt-nao').onclick = () => {
    if (!podeEditar(showToast)) return;
    openModal(
      `<h2>Motivo — Não administrado</h2>
       <p>${esc(med.nome)} (${esc(diaMeta?.nome || diaKey)})</p>
       <label>Justificativa obrigatória<textarea id="just" rows="3" placeholder="Ex.: paciente em jejum para exame"></textarea></label>`,
      () => {
        const j = $('#just').value.trim();
        if (!j) return false;
        registrarDoseSemana(diaKey, medId, 'Não administrado', j);
        render();
      }
    );
  };

  const btnDesfazer = $('#opt-desfazer');
  if (btnDesfazer) {
    btnDesfazer.onclick = () => {
      if (!podeEditar(showToast)) return;
      delete dosesDia[medId];
      registrarLog(`Status limpo para Pendente (${diaMeta?.nome}): ${med.nome}`);
      $('#dlg').close();
      render();
    };
  }

  const btnExcluir = $('#opt-excluir');
  if (btnExcluir) {
    btnExcluir.onclick = () => {
      openModal(
        '<h2>Excluir medicamento</h2><p>Remover este medicamento da grade semanal? O histórico será mantido.</p>',
        () => {
          S.meds = S.meds.filter(x => x.id != medId);
          registrarLog(`Medicamento excluído: ${med.nome}`);
          render();
        }
      );
    };
  }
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
        icone: '💊',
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
        showToast('Medicamento salvo na grade semanal.', 'ok');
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

function abrirModalNovaTarefa() {
  openModal(
    `<h2>Nova tarefa na rotina</h2>
     <label>Categoria
       <select id="t-tipo">
         ${Object.entries(CICLO_TIPOS).map(([key, meta]) => `
           <option value="${key}" ${key === 'saude' ? 'selected' : ''}>${meta.icon} ${esc(meta.label)}</option>`).join('')}
       </select>
     </label>
     <label>Horário<input id="t-hora" type="time" value="09:00"></label>
     <label>Descrição da tarefa<input id="t-txt" placeholder="Ex.: Consulta no dentista"></label>
     <label>Responsável
       <select id="t-resp">
         ${S.rede.map(r => `<option value="${esc(r.nome)}">${esc(r.nome)} (${esc(r.papel)})</option>`).join('')}
       </select>
     </label>`,
    () => {
      const tipo = $('#t-tipo').value;
      const meta = CICLO_TIPOS[tipo] || CICLO_TIPOS.saude;
      const hora = $('#t-hora').value;
      const txt = $('#t-txt').value.trim();
      const resp = $('#t-resp').value;
      if (!hora || !txt) {
        showToast('Informe o horário e a descrição da tarefa.');
        return false;
      }

      const id = Date.now();
      S.tarefas.push({
        id,
        hora,
        duracaoMin: 30,
        cat: meta.label,
        tipo,
        txt,
        resp,
        status: 'Pendente'
      });

      // Sincroniza automaticamente com o ciclo em meia-lua do dia de hoje
      const hojeISO = toISODate(new Date());
      const ciclo = getCicloDia(hojeISO);
      const hNum = Number(hora.slice(0, 2));
      const periodo = hNum >= 18 || hNum < 6 ? 'noite' : 'dia';
      if (tipo === 'acordar') ciclo.acordar = hora;
      if (tipo === 'dormir') ciclo.dormir = hora;

      ciclo.eventos.push({
        id: id + 1,
        rotinaId: id,
        hora,
        periodo,
        tipo,
        titulo: txt,
        detalhe: `Adicionado pela Rotina • Resp.: ${resp}`,
        autor: quem()
      });

      registrarLog(`Nova tarefa na rotina (${hora}): ${txt}`);
      showToast('Tarefa adicionada à agenda e ao ciclo de hoje!', 'ok');
      render();
    },
    'Adicionar à agenda'
  );
}

function abrirModalEventoCiclo(tipoInicial = 'saude') {
  const metaPadrao = CICLO_TIPOS[tipoInicial] || CICLO_TIPOS.saude;
  const periodoAtual = S.periodoCiclo || metaPadrao.periodoPadrao || 'dia';
  const horaSugerida = horaAtualFormatada();

  openModal(
    `<h2>Adicionar ao ciclo (${esc(S.diaSelecionado)})</h2>
     <label>Tipo de atividade
       <select id="ev-tipo">
         ${Object.entries(CICLO_TIPOS).map(([key, meta]) => `
           <option value="${key}" ${key === tipoInicial ? 'selected' : ''}>${meta.icon} ${esc(meta.label)}</option>`).join('')}
       </select>
     </label>
     <label>Horário<input id="ev-hora" type="time" value="${esc(horaSugerida)}"></label>
     <label>Período no arco
       <select id="ev-periodo">
         <option value="dia" ${periodoAtual === 'dia' ? 'selected' : ''}>☀️ Dia</option>
         <option value="noite" ${periodoAtual === 'noite' ? 'selected' : ''}>🌙 Noite</option>
       </select>
     </label>
     <label>Descrição<input id="ev-titulo" placeholder="Ex.: Consulta no dentista ou Banho assistido"></label>
     <label>Responsável
       <select id="ev-resp">
         ${S.rede.map(r => `<option value="${esc(r.nome)}">${esc(r.nome)} (${esc(r.papel)})</option>`).join('')}
       </select>
     </label>
     <label>Observações (opcional)<textarea id="ev-detalhe" rows="2" placeholder="Ex.: Levar exames ou pressão 120x80"></textarea></label>`,
    () => {
      const tipo = $('#ev-tipo').value;
      const hora = $('#ev-hora').value;
      const periodo = $('#ev-periodo').value;
      const meta = CICLO_TIPOS[tipo] || { label: tipo };
      const titulo = $('#ev-titulo').value.trim() || meta.label;
      const resp = $('#ev-resp').value;
      const detalhe = $('#ev-detalhe').value.trim();

      if (!hora) {
        showToast('Informe o horário do evento.');
        return false;
      }

      const id = Date.now();
      const targetIso = periodo === 'noite' && Number(hora.slice(0, 2)) >= 18
        ? addDays(S.diaSelecionado, -1)
        : S.diaSelecionado;

      const ciclo = getCicloDia(targetIso);
      if (tipo === 'acordar') ciclo.acordar = hora;
      if (tipo === 'dormir') ciclo.dormir = hora;

      ciclo.eventos.push({
        id,
        hora,
        periodo,
        tipo,
        titulo,
        detalhe,
        autor: quem()
      });

      // Se o evento pertencer ao dia de hoje, sincroniza também na aba Rotina
      if (targetIso === toISODate(new Date())) {
        S.tarefas.push({
          id: id + 1,
          hora,
          duracaoMin: 30,
          cat: meta.label,
          tipo,
          txt: titulo,
          resp,
          status: 'Pendente'
        });
      }

      S.periodoCiclo = periodo;
      registrarLog(`Ciclo (${targetIso} ${hora}): ${titulo}`);
      showToast(`"${titulo}" adicionado ao ciclo!`, 'ok');
      render();
    },
    'Adicionar ao ciclo'
  );
}

const ACOES = {
  entrar: id => {
    const p = S.perfis.find(item => item.id === id);
    if (!p) return;
    stopSpeech();
    S.perfil = p.id;
    S.modo = Boolean(p.modoIdosoPadrao);
    S.aba = 'inicio';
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
  opcoesMed: (_id, btn) => {
    abrirOpcoesMedicamento(btn.dataset.dia, btn.dataset.id);
  },
  abrirCadastro: () => podeEditar(showToast) && abrirModalCadastro(),
  abrirNovaTarefa: () => podeEditar(showToast) && abrirModalNovaTarefa(),
  tarefa: id => {
    if (!podeEditar(showToast)) return;
    const t = S.tarefas.find(item => item.id == id);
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
    const horario = horaAtualFormatada();
    S.sinais.push({ quando: `Hoje ${horario}`, v: valor });
    registrarLog(valor);

    const hojeISO = toISODate(new Date());
    const ciclo = getCicloDia(hojeISO);
    const hNum = Number(horario.slice(0, 2));
    ciclo.eventos.push({
      id: Date.now(),
      hora: horario,
      periodo: hNum >= 18 || hNum < 6 ? 'noite' : 'dia',
      tipo: 'sinais',
      titulo: valor,
      detalhe: 'Registrado na aba Rotina',
      autor: quem()
    });

    showToast(`Registrado: ${valor}`, 'ok');
  },
  toggleCalendario: () => {
    S.calendarioAberto = !S.calendarioAberto;
    if (S.calendarioAberto) {
      const dt = parseISODate(S.diaSelecionado);
      S.calMesAno = { year: dt.getFullYear(), month: dt.getMonth() };
    }
  },
  mudarMes: delta => {
    const dt = parseISODate(S.diaSelecionado);
    const cur = S.calMesAno || { year: dt.getFullYear(), month: dt.getMonth() };
    const next = new Date(cur.year, cur.month + Number(delta), 1);
    S.calMesAno = { year: next.getFullYear(), month: next.getMonth() };
  },
  selecionarDia: iso => {
    if (!S.calendarioAberto && S.diaSelecionado === iso) {
      S.calendarioAberto = true;
      const dt = parseISODate(iso);
      S.calMesAno = { year: dt.getFullYear(), month: dt.getMonth() };
      return;
    }
    S.diaSelecionado = iso;
    S.calendarioAberto = false;
  },
  cicloPeriodo: periodo => {
    S.periodoCiclo = periodo;
  },
  abrirEventoCiclo: () => podeEditar(showToast) && abrirModalEventoCiclo('saude'),
  atalhoCiclo: tipo => podeEditar(showToast) && abrirModalEventoCiclo(tipo),
  detalheEvento: (id, btn) => {
    const sourceIso = btn?.dataset?.iso || S.diaSelecionado;
    const ciclo = getCicloDia(sourceIso);
    const ev = ciclo.eventos.find(item => item.id == id);
    if (!ev) return;
    const meta = CICLO_TIPOS[ev.tipo] || { icon: '📌', label: ev.tipo };
    openModal(
      `<h2>${meta.icon} ${esc(ev.titulo)}</h2>
       <p><strong>Data:</strong> ${esc(sourceIso)}</p>
       <p><strong>Horário:</strong> ${esc(ev.hora)} (${ev.periodo === 'dia' ? '☀️ Dia' : '🌙 Noite'})</p>
       <p><strong>Categoria:</strong> ${esc(meta.label)}</p>
       <p><strong>Registrado por:</strong> ${esc(ev.autor)}</p>
       ${ev.detalhe ? `<p><strong>Detalhes:</strong> ${esc(ev.detalhe)}</p>` : ''}
       <button type="button" class="sec" id="rm-ev">Remover este evento do ciclo</button>`
    );
    $('#rm-ev').onclick = () => {
      ciclo.eventos = ciclo.eventos.filter(item => item.id != id);
      $('#dlg').close();
      render();
    };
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
      registrarLog(`Retificação de "${h.txt}" Motivo: ${j}`);
      render();
    }
  ),
  baixarQr: () => {
    const ok = downloadQrCanvas($('#ficha-qrcode-canvas'), 'ficha-clinica-helena-amparoapp.png');
    if (ok) showToast('QR Code baixado em PNG!', 'ok');
    return 'manter';
  },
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
    `<div class="sos-modal-head">
       <h2>🚨 Emergência</h2>
       <button type="button" class="modal-close-x" data-a="fecharModal" data-close-modal aria-label="Fechar janela de emergência">✕</button>
     </div>
     <a class="btn sos" href="tel:192">Ligar SAMU 192</a>
     <a class="btn" href="tel:193">Ligar Bombeiros 193</a>
     <a class="btn" href="tel:+5561900000001">Ligar para Carlos (número fictício)</a>
     ${renderClinicalSummaryCard(S.idoso, S.meds)}`
  ),
  fecharModal: () => {
    closeModal();
    return 'manter';
  },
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
  if (ACOES[action](btn.dataset.id, btn) === 'manter') return;
  if (!isModalOpen() && action !== 'imprimir') {
    render();
  }
});

document.addEventListener('change', event => {
  const target = event.target;
  if (target.id === 'periodo') {
    S.periodo = Number(target.value);
  } else if (target.dataset.resp) {
    const t = S.tarefas.find(item => item.id == target.dataset.resp);
    if (t) {
      t.resp = target.value;
      registrarLog(`Tarefa atribuída a ${target.value}`);
    }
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
