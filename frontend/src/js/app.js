const K = 'amparo-v2';
const $ = s => document.querySelector(s);
const inicio = Date.now();

const clone = () => structuredClone(DEMO);

let S;
try {
  S = JSON.parse(localStorage.getItem(K));
} catch {}
S = S || clone();

if (!Array.isArray(S.perfis)) {
  S.perfis = clone().perfis;
}

const base = S.min;
const agora = () => base + Math.floor((Date.now() - inicio) / 60000);
const hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const min = h => +h.slice(0, 2) * 60 + +h.slice(3);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const perfilAtual = () => S.perfis.find(p => p.id === S.perfil) || null;
const quem = () => perfilAtual()?.nome || 'Visitante';
const pode = () => S.perfil !== 'visual' || (aviso('Perfil Visualizador não pode alterar dados.'), false);
const admin = () => S.perfil === 'tutor';

function salvar() {
  S.min = agora();
  try {
    localStorage.setItem(K, JSON.stringify(S));
  } catch {}
}

function log(txt, extra = {}) {
  S.hist.unshift({ id: Date.now(), min: agora(), autor: quem(), txt, ...extra });
}

function aviso(t) {
  $('#toast').innerHTML = `<div class="card aviso">${esc(t)}<button data-a="fechaToast">Entendi</button></div>`;
}

function falar(t) {
  if (!window.speechSynthesis) return aviso('Este navegador não tem leitura por voz.');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = 'pt-BR';
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

function modal(html, ok) {
  const d = $('#dlg');
  d.innerHTML = html + (ok ? '<button class="pri" id="ok">Confirmar</button>' : '') + '<button class="sec" id="nao">Fechar</button>';
  d.showModal();
  $('#nao').onclick = () => d.close();
  if (ok) {
    $('#ok').onclick = () => {
      if (ok() !== false) {
        d.close();
        render();
      }
    };
  }
}

const turno = h => (min(h) < 720 ? '☀️ Manhã' : min(h) < 1080 ? '🌤️ Tarde' : '🌙 Noite');

function cardMed(m) {
  const d = S.doses[m.id];
  const atraso = !d && m.critico && agora() - min(m.hora) > 30;
  return `
    <article class="card ${d?.st === 'Tomado' ? 'ok' : atraso ? 'alerta' : d ? 'aviso' : ''}">
      <div class="hora">${m.hora}</div>
      <div>${turno(m.hora)}</div>
      <h3>${esc(m.nome)} ${esc(m.dose)}</h3>
      <p>${esc(m.via)}, ${esc(m.cor)}</p>
      ${atraso ? `<p><b>Atrasado há mais de 30 minutos.</b> Alerta prioritário enviado a Carlos (simulação).</p>` : ''}
      ${d?.st === 'Tomado'
        ? `<p role="status"><b>Medicamento já administrado por ${esc(d.por)} às ${esc(d.h)}</b></p>
           <button class="sec" data-a="tomar" data-id="${m.id}">Confirmar novamente</button>`
        : `${d ? `<p><b>${esc(d.st)}</b> por ${esc(d.por)} às ${esc(d.h)}. ${esc(d.motivo || '')}</p>` : ''}
           <button class="pri" data-a="tomar" data-id="${m.id}">${S.perfil === 'idoso' ? 'Confirmar que Tomei' : 'Confirmar administração'}</button>
           <button data-a="adiar" data-id="${m.id}">Adiar</button>
           <button class="sec" data-a="nao" data-id="${m.id}">Não administrado</button>`}
      ${admin() ? `<button class="sec" data-a="excluir" data-id="${m.id}">Excluir medicamento</button>` : ''}
    </article>`;
}

const lembrete = () => {
  const m = [...S.meds].sort((a, b) => a.hora.localeCompare(b.hora)).find(item => S.doses[item.id]?.st !== 'Tomado');
  return m
    ? `Próximo remédio: ${m.nome}, ${m.dose}, horário ${m.hora}.`
    : `Todos os remédios foram confirmados. Próximo compromisso: ${S.agenda[0].esp}, ${S.agenda[0].data}.`;
};

function fichaUsuario(p) {
  const f = p.ficha;
  const itens = [
    ['Nome completo', p.nomeCompleto],
    ['Papel no cuidado', f.vinculo],
    ['Idade', `${f.idade} anos (${f.nascimento})`],
    ['Telefone', f.telefone],
    f.email ? ['E-mail', f.email] : null,
    ['Endereço', f.endereco],
    f.sangue ? ['Tipo sanguíneo', f.sangue] : null,
    f.cronicas ? ['Condições de saúde', f.cronicas] : null,
    f.alergias ? ['Alergias', f.alergias.join(', ')] : null,
    f.sus ? ['Cartão SUS', f.sus] : null,
    f.medicoReferencia ? ['Médico de referência', f.medicoReferencia] : null,
    f.contatoEmergencia ? ['Contato de emergência', f.contatoEmergencia] : null,
    f.turno ? ['Turno de atendimento', f.turno] : null,
    f.registro ? ['Qualificação', f.registro] : null,
    f.disponibilidade ? ['Disponibilidade', f.disponibilidade] : null,
    f.permissoesResumo ? ['Responsabilidades', f.permissoesResumo] : null,
    ['Observações', f.observacoes]
  ].filter(Boolean);

  return `
    <section class="card">
      <span class="badge-demo">Ficha fictícia para demonstração do MVP</span>
      <div class="ficha-header">
        <img class="ficha-avatar" src="${esc(p.avatar)}" alt="Foto de ${esc(p.nome)}">
        <div>
          <h3>${esc(p.nome)}</h3>
          <p style="margin:0;color:var(--color-text-secondary)">${esc(p.papel)}</p>
        </div>
      </div>
      <ul class="ficha-lista">
        ${itens.map(([rotulo, valor]) => `<li><b>${esc(rotulo)}:</b> ${esc(valor)}</li>`).join('')}
      </ul>
    </section>`;
}

const fichaClinica = () => {
  const i = S.idoso;
  return `
    <div class="card alerta">
      <h3>Ficha de emergência: ${esc(i.nome)}, ${i.idade} anos</h3>
      <p>
        Tipo sanguíneo: <b>${esc(i.sangue)}</b><br>
        Alergias: <b>${esc(i.alergias.join(', '))}</b><br>
        Condições: ${esc(i.cronicas)}<br>
        Cartão SUS: ${esc(i.sus)}<br>
        Endereço: ${esc(i.endereco)}
      </p>
    </div>`;
};

function telaSelecaoPerfil() {
  return `
    <section class="profile-screen" aria-labelledby="titulo-perfis">
      <h1 id="titulo-perfis">Quem está usando o AmparoApp?</h1>
      <p class="profile-subtitle">Escolha seu perfil para abrir a demonstração do MVP</p>

      <div class="profile-grid" role="list">
        ${S.perfis.map(p => `
          <button type="button" class="profile-card-btn" role="listitem" data-a="entrar" data-id="${esc(p.id)}">
            <span class="profile-avatar-ring">
              <img class="profile-avatar-img" src="${esc(p.avatar)}" alt="Foto de ${esc(p.nome)}">
            </span>
            <span class="profile-name">${esc(p.nome)}</span>
            <span class="profile-role">${esc(p.papel)}</span>
            <span class="profile-desc">${esc(p.descricaoCurta)}</span>
          </button>
        `).join('')}
      </div>

      <div class="card demo-note">
        <b>Modo de demonstração MVP:</b>
        <p style="margin:6px 0 10px">Cada perfil abre com layout adaptado e ficha fictícia pronta para apresentação.</p>
        <button class="sec" data-a="restaurar">Restaurar Dados de Demonstração</button>
      </div>
    </section>`;
}

const telas = {
  hoje: () => `
    <h2>Remédios de hoje</h2>
    ${S.modo ? '<button data-a="ouvir">🔊 Ouvir Lembrete</button>' : ''}
    ${[...S.meds].sort((a, b) => a.hora.localeCompare(b.hora)).map(cardMed).join('')}
    ${S.perfil === 'idoso' ? '' : `
      <div class="card">
        <h3>Cadastrar medicamento</h3>
        ${[['nome', 'Nome'], ['principio', 'Princípio ativo'], ['dose', 'Dosagem'], ['via', 'Via'], ['dur', 'Duração'], ['cor', 'Aparência']].map(([i, l]) => `<label>${l}<input id="f-${i}"></label>`).join('')}
        <label>Horário<input id="f-hora" type="time"></label>
        <label><input id="f-critico" type="checkbox">Uso contínuo ou crítico</label>
        <button class="pri" data-a="cadastrar">Salvar medicamento</button>
      </div>`}`,

  rotina: () => `
    <h2>Cuidados do dia</h2>
    ${S.tarefas.map(t => `
      <div class="card ${t.status === 'Concluído' ? 'ok' : ''}">
        <h3>${esc(t.cat)}</h3>
        <p>${esc(t.txt)}<br>Responsável: ${esc(t.resp)}<br>Situação: <b>${esc(t.status)}</b></p>
        ${t.status === 'Concluído' ? '' : `<button class="pri" data-a="tarefa" data-id="${t.id}">${t.status === 'Pendente' ? 'Começar' : 'Concluir'}</button>`}
        ${admin() ? `<label>Atribuir a<select data-resp="${t.id}">${S.rede.map(r => `<option ${r.nome === t.resp ? 'selected' : ''}>${esc(r.nome)}</option>`).join('')}</select></label>` : ''}
      </div>`).join('')}
    <div class="card">
      <h3>Sinais vitais</h3>
      <label>Pressão (ex.: 120x80)<input id="pa"></label>
      <label>Glicemia (mg/dL)<input id="gl" type="number"></label>
      <button class="pri" data-a="sinais">Registrar sinais</button>
    </div>
    <h2>Consultas e exames</h2>
    ${S.agenda.map(a => `<div class="card"><h3>${esc(a.data)}: ${esc(a.esp)}</h3><p>${esc(a.medico)}<br>${esc(a.local)}<br>Preparo: ${esc(a.preparo)}</p></div>`).join('')}`,

  hist: () => `
    <h2>Histórico de cuidados</h2>
    ${S.hist.map(h => `
      <div class="card">
        <b>${hm(h.min)}, ${esc(h.autor)}</b>
        <p>${esc(h.txt)}</p>
        ${h.ret
          ? '<p><b>Retificado.</b> O registro original foi mantido.</p>'
          : h.med != null && agora() - h.min <= 120
            ? `<button data-a="retificar" data-id="${h.id}">Retificar com justificativa</button>`
            : ''}
      </div>`).join('')}`,

  familia: () => {
    const p = perfilAtual();
    const i = S.idoso;
    const blocoIdoso = `
      <h2>Minha ficha</h2>
      ${fichaUsuario(p)}
      ${fichaClinica()}
      <h2>Contatos de apoio</h2>
      ${S.rede.map(r => `<div class="card"><h3>${esc(r.nome)}</h3><p>${esc(r.papel)}</p></div>`).join('')}`;

    if (S.perfil === 'idoso') {
      return blocoIdoso;
    }

    return `
      <h2>Minha ficha de usuário</h2>
      ${fichaUsuario(p)}
      <h2>Ficha clínica da pessoa assistida</h2>
      ${fichaClinica()}
      <label>Período<select id="periodo">${[7, 15, 30, 90].map(d => `<option value="${d}" ${d == S.periodo ? 'selected' : ''}>Últimos ${d} dias</option>`).join('')}</select></label>
      <div class="card">
        <h3>Relatório de ${esc(i.nome)}</h3>
        <p>Adesão aos medicamentos: <b>${S.adesao[S.periodo]}%</b> (dado de demonstração)</p>
        <h3>Sinais vitais recentes</h3>
        ${S.sinais.map(s => `<p>${esc(s.quando)}: ${esc(s.v)}</p>`).join('')}
        <h3>Intercorrências e registros de hoje</h3>
        ${S.hist.map(h => `<p>${hm(h.min)}, ${esc(h.autor)}: ${esc(h.txt)}</p>`).join('')}
      </div>
      <button class="pri" data-a="imprimir">Imprimir ou salvar PDF</button>
      ${admin() ? `
        <button data-a="link">Gerar link para profissional</button>
        ${S.link ? `<div class="card aviso">Link fictício: amparo.exemplo/r/${S.link}<br>Expira em 24 horas.<button data-a="revogar">Revogar link</button></div>` : ''}
        <h2>Rede de cuidado</h2>
        ${S.rede.map((r, n) => `
          <div class="card">
            <h3>${esc(r.nome)}</h3>
            <p>${esc(r.papel)}</p>
            ${r.papel === 'Administrador' ? '' : `<button data-a="titular" data-id="${n}">Tornar Administrador</button>`}
            <button class="sec" data-a="remover" data-id="${n}">Remover da rede</button>
          </div>`).join('')}` : ''}`;
  }
};

function render() {
  const p = perfilAtual();
  const app = $('#app');
  const footer = $('#app-footer');

  if (!p) {
    document.body.classList.remove('modo-idoso');
    app.classList.add('modo-selecao');
    footer.classList.add('oculto');
    $('#topo').innerHTML = '';
    $('#relogio').textContent = 'Horário da demonstração: ' + hm(agora());
    $('#tela').innerHTML = telaSelecaoPerfil();
    salvar();
    return;
  }

  app.classList.remove('modo-selecao');
  footer.classList.remove('oculto');
  document.body.classList.toggle('modo-idoso', S.modo);

  $('#topo').innerHTML = `
    <div class="user-bar">
      <div class="user-chip">
        <img class="avatar-mini" src="${esc(p.avatar)}" alt="Foto de ${esc(p.nome)}">
        <div class="user-meta">
          <strong>${esc(p.nome)}</strong>
          <span>${esc(p.papel)}</span>
        </div>
      </div>
      <button type="button" class="btn-inline sec" data-a="trocarPerfil">Trocar usuário</button>
    </div>
    <div class="header-actions">
      <button type="button" id="modo" class="btn-inline" data-a="modo" aria-pressed="${S.modo}">${S.modo ? 'Desativar Modo Idoso' : 'Ativar Modo Idoso'}</button>
    </div>`;

  $('#relogio').textContent = 'Horário da demonstração: ' + hm(agora());

  const abas = S.perfil === 'idoso'
    ? [['hoje', '💊 Remédios'], ['rotina', '✅ Rotina'], ['familia', '🪪 Minha Ficha']]
    : [['hoje', '💊 Remédios'], ['rotina', '✅ Rotina'], ['hist', '🕘 Histórico'], ['familia', '📋 Ficha']];

  if (!abas.some(a => a[0] === S.aba)) {
    S.aba = 'hoje';
  }

  $('nav').innerHTML = abas.map(([k, l]) =>
    `<button data-a="aba" data-id="${k}" ${k === S.aba ? 'aria-current="page"' : ''}>${l}</button>`
  ).join('');

  $('#tela').innerHTML = telas[S.aba]();
  salvar();
}

function dose(id, st, motivo) {
  const m = S.meds.find(item => item.id == id);
  const d = S.doses[id];
  if (d?.st === 'Tomado') return aviso(`Medicamento já administrado por ${d.por} às ${d.h}`);
  S.doses[id] = { st, motivo, por: quem(), h: hm(agora()) };
  log(`${st}: ${m.nome} ${m.dose} (${m.hora}). ${motivo || ''}`, { med: +id });
  aviso(`${st}: ${m.nome} ${m.dose}, às ${hm(agora())}. Para corrigir, use Retificar no Histórico${S.perfil === 'idoso' ? ' (perfil do cuidador)' : ''}.`);
}

const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const grupos = { dipirona: ['dipirona', 'metamizol', 'novalgina'], aas: ['aas', 'acetilsalicilico', 'aspirina'] };

function cadastrar() {
  const v = i => $('#f-' + i).value.trim();
  if (!v('nome') || !v('principio') || !v('dose') || !v('hora')) {
    return aviso('Preencha nome, princípio ativo, dosagem e horário.'), 'manter';
  }
  const m = { id: Date.now(), critico: $('#f-critico').checked };
  ['nome', 'principio', 'dose', 'via', 'dur', 'cor', 'hora'].forEach(i => (m[i] = v(i)));
  if (m.critico && !admin()) {
    return aviso('Só o Administrador Familiar altera medicamentos de uso contínuo.');
  }
  const txt = norm(m.nome + ' ' + m.principio);
  const al = S.idoso.alergias.find(a => (grupos[norm(a)] || [norm(a)]).some(x => new RegExp('\\b' + x + '\\b').test(txt)));
  const gravar = () => {
    S.meds.push(m);
    log(`Cadastrado: ${m.nome} ${m.dose}${al ? ' com ciência da alergia a ' + al : ''}`);
    aviso('Medicamento salvo.');
  };
  if (al) {
    modal(
      `<div class="card alerta" role="alert"><h2>Alerta de alergia: ${esc(al)}</h2><p>A ficha de Dona Helena registra essa alergia. Confirme com um profissional de saúde antes de usar.</p><label><input type="checkbox" id="ciente">Estou ciente e assumo o registro</label></div>`,
      () => {
        if (!$('#ciente').checked) return false;
        gravar();
      }
    );
  } else {
    gravar();
    render();
  }
}

const acoes = {
  entrar: id => {
    const p = S.perfis.find(item => item.id === id);
    if (!p) return;
    S.perfil = p.id;
    S.modo = Boolean(p.modoIdosoPadrao);
    S.aba = 'hoje';
    $('#toast').innerHTML = '';
  },
  trocarPerfil: () => {
    S.perfil = null;
    $('#toast').innerHTML = '';
  },
  aba: id => { S.aba = id; },
  fechaToast: () => ($('#toast').innerHTML = '', 'manter'),
  ouvir: () => (falar(lembrete()), 'manter'),
  tomar: id => pode() && dose(id, 'Tomado'),
  adiar: id => pode() && dose(id, 'Adiado'),
  nao: id => pode() && modal('<label>Justificativa<textarea id="just"></textarea></label>', () => {
    const j = $('#just').value.trim();
    if (!j) return false;
    dose(id, 'Não administrado', j);
  }),
  excluir: id => modal('<p>Excluir este medicamento? O histórico será mantido.</p>', () => {
    const m = S.meds.find(x => x.id == id);
    S.meds = S.meds.filter(x => x !== m);
    log('Medicamento excluído: ' + m.nome);
  }),
  cadastrar: () => pode() && cadastrar(),
  tarefa: id => {
    if (!pode()) return;
    const t = S.tarefas[id];
    t.status = t.status === 'Pendente' ? 'Em andamento' : 'Concluído';
    log(`${t.txt}: ${t.status}`);
  },
  sinais: () => {
    if (!pode()) return;
    const p = $('#pa').value.trim();
    const g = $('#gl').value;
    if (!p && !g) return aviso('Informe a pressão ou a glicemia.');
    const v = [p && 'Pressão ' + p, g && 'glicemia ' + g].filter(Boolean).join(', ');
    S.sinais.push({ quando: 'Hoje ' + hm(agora()), v });
    log(v);
    aviso('Registrado: ' + v);
  },
  retificar: id => pode() && modal('<label>Justificativa da retificação<textarea id="just"></textarea></label>', () => {
    const j = $('#just').value.trim();
    if (!j) return false;
    const h = S.hist.find(item => item.id == id);
    h.ret = true;
    if (!S.hist.some(x => x.med === h.med && x.id > h.id && !x.ret)) delete S.doses[h.med];
    log(`Retificação de "${h.txt}" Motivo: ${j}`);
  }),
  imprimir: () => print(),
  link: () => { S.link = Math.random().toString(36).slice(2, 8); },
  revogar: () => { S.link = null; },
  titular: n => {
    S.rede[n].papel = 'Administrador';
    log(S.rede[n].nome + ' agora é Administrador');
  },
  remover: n => {
    const r = S.rede[n];
    if (r.papel === 'Administrador' && S.rede.filter(x => x.papel === 'Administrador').length < 2) {
      return aviso('Não é possível remover o único Administrador. Transfira a titularidade antes.');
    }
    modal(`<p>Remover ${esc(r.nome)} da rede?</p>`, () => {
      S.rede.splice(n, 1);
      log(r.nome + ' removido da rede');
    });
  },
  modo: () => { S.modo = !S.modo; },
  sos: () => modal(`<h2>Emergência</h2><a class="btn sos" href="tel:192">Ligar SAMU 192</a><a class="btn" href="tel:193">Ligar Bombeiros 193</a><a class="btn" href="tel:+5561900000001">Ligar para Carlos (número fictício)</a>${fichaClinica()}`),
  restaurar: () => modal('<p>Restaurar os dados de demonstração?</p>', () => {
    try { localStorage.removeItem(K); } catch {}
    location.reload();
  })
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const a = b.dataset.a;
  if (acoes[a](b.dataset.id) === 'manter') return;
  if (!$('#dlg').open && a !== 'imprimir') render();
});

document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'periodo') {
    S.periodo = +t.value;
  } else if (t.dataset.resp) {
    S.tarefas[t.dataset.resp].resp = t.value;
    log('Tarefa atribuída a ' + t.value);
  } else {
    return;
  }
  render();
});

render();
