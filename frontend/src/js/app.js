const K='amparo-v1',$=s=>document.querySelector(s),inicio=Date.now();
const clone=()=>structuredClone(DEMO);
let S;try{S=JSON.parse(localStorage.getItem(K))}catch{}S=S||clone();
const base=S.min;
const agora=()=>base+Math.floor((Date.now()-inicio)/60000);
const hm=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const min=h=>+h.slice(0,2)*60+ +h.slice(3);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const quem=()=>({idoso:'Dona Helena',tutor:'Carlos',cuidador:'Marta',visual:'Ana'}[S.perfil]);
const pode=()=>S.perfil!=='visual'||(aviso('Perfil Visualizador não pode alterar dados.'),false);
const admin=()=>S.perfil==='tutor';
function salvar(){S.min=agora();try{localStorage.setItem(K,JSON.stringify(S))}catch{}}
function log(txt,extra={}){S.hist.unshift({id:Date.now(),min:agora(),autor:quem(),txt,...extra})}
function aviso(t){$('#toast').innerHTML=`<div class="card aviso">${esc(t)}<button data-a="fechaToast">Entendi</button></div>`}
function falar(t){if(!window.speechSynthesis)return aviso('Este navegador não tem leitura por voz.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.rate=.9;speechSynthesis.speak(u)}
function modal(html,ok){const d=$('#dlg');d.innerHTML=html+(ok?'<button class="pri" id="ok">Confirmar</button>':'')+'<button id="nao">Fechar</button>';d.showModal();$('#nao').onclick=()=>d.close();if(ok)$('#ok').onclick=()=>{if(ok()!==false){d.close();render()}}}
const turno=h=>min(h)<720?'☀️ Manhã':min(h)<1080?'🌤️ Tarde':'🌙 Noite';
function cardMed(m){const d=S.doses[m.id],atraso=!d&&m.critico&&agora()-min(m.hora)>30;
return `<article class="card ${d?.st==='Tomado'?'ok':atraso?'alerta':d?'aviso':''}"><div class="hora">${m.hora}</div><div>${turno(m.hora)}</div><h3>${esc(m.nome)} ${esc(m.dose)}</h3><p>${esc(m.via)}, ${esc(m.cor)}</p>
${atraso?`<p><b>Atrasado há mais de 30 minutos.</b> Alerta prioritário enviado a Carlos (simulação).</p>`:''}
${d?.st==='Tomado'?`<p role="status"><b>Medicamento já administrado por ${d.por} às ${d.h}</b></p><button data-a="tomar" data-id="${m.id}">Confirmar novamente</button>`:
`${d?`<p><b>${d.st}</b> por ${d.por} às ${d.h}. ${esc(d.motivo||'')}</p>`:''}<button class="pri" data-a="tomar" data-id="${m.id}">${S.perfil==='idoso'?'Confirmar que Tomei':'Confirmar administração'}</button><button data-a="adiar" data-id="${m.id}">Adiar</button><button data-a="nao" data-id="${m.id}">Não administrado</button>`}
${admin()?`<button data-a="excluir" data-id="${m.id}">Excluir medicamento</button>`:''}</article>`}
const lembrete=()=>{const m=[...S.meds].sort((a,b)=>a.hora.localeCompare(b.hora)).find(m=>S.doses[m.id]?.st!=='Tomado');return m?`Próximo remédio: ${m.nome}, ${m.dose}, horário ${m.hora}.`:`Todos os remédios foram confirmados. Próximo compromisso: ${S.agenda[0].esp}, ${S.agenda[0].data}.`};
const telas={
hoje:()=>`<h2>Remédios de hoje</h2>${S.modo?'<button data-a="ouvir">🔊 Ouvir Lembrete</button>':''}${[...S.meds].sort((a,b)=>a.hora.localeCompare(b.hora)).map(cardMed).join('')}
${S.perfil==='idoso'?'':`<div class="card"><h3>Cadastrar medicamento</h3>${[['nome','Nome'],['principio','Princípio ativo'],['dose','Dosagem'],['via','Via'],['dur','Duração'],['cor','Aparência']].map(([i,l])=>`<label>${l}<input id="f-${i}"></label>`).join('')}<label>Horário<input id="f-hora" type="time"></label><label><input id="f-critico" type="checkbox">Uso contínuo ou crítico</label><button class="pri" data-a="cadastrar">Salvar medicamento</button></div>`}`,
rotina:()=>`<h2>Cuidados do dia</h2>${S.tarefas.map(t=>`<div class="card ${t.status==='Concluído'?'ok':''}"><h3>${t.cat}</h3><p>${t.txt}<br>Responsável: ${t.resp}<br>Situação: <b>${t.status}</b></p>${t.status==='Concluído'?'':`<button class="pri" data-a="tarefa" data-id="${t.id}">${t.status==='Pendente'?'Começar':'Concluir'}</button>`}${admin()?`<label>Atribuir a<select data-resp="${t.id}">${S.rede.map(r=>`<option ${r.nome===t.resp?'selected':''}>${r.nome}</option>`).join('')}</select></label>`:''}</div>`).join('')}
<div class="card"><h3>Sinais vitais</h3><label>Pressão (ex.: 120x80)<input id="pa"></label><label>Glicemia (mg/dL)<input id="gl" type="number"></label><button class="pri" data-a="sinais">Registrar sinais</button></div>
<h2>Consultas e exames</h2>${S.agenda.map(a=>`<div class="card"><h3>${a.data}: ${a.esp}</h3><p>${a.medico}<br>${a.local}<br>Preparo: ${a.preparo}</p></div>`).join('')}`,
hist:()=>`<h2>Histórico de cuidados</h2>${S.hist.map(h=>`<div class="card"><b>${hm(h.min)}, ${h.autor}</b><p>${esc(h.txt)}</p>${h.ret?'<p><b>Retificado.</b> O registro original foi mantido.</p>':h.med!=null&&agora()-h.min<=120?`<button data-a="retificar" data-id="${h.id}">Retificar com justificativa</button>`:''}</div>`).join('')}`,
familia:()=>{const i=S.idoso;return `<h2>Ficha clínica e relatório</h2>${ficha()}<label>Período<select id="periodo">${[7,15,30,90].map(p=>`<option value="${p}" ${p==S.periodo?'selected':''}>Últimos ${p} dias</option>`).join('')}</select></label>
<div class="card"><h3>Relatório de ${esc(i.nome)}</h3><p>Adesão aos medicamentos: <b>${S.adesao[S.periodo]}%</b> (dado de demonstração)</p><h3>Sinais vitais recentes</h3>${S.sinais.map(s=>`<p>${s.quando}: ${esc(s.v)}</p>`).join('')}<h3>Intercorrências e registros de hoje</h3>${S.hist.map(h=>`<p>${hm(h.min)}, ${h.autor}: ${esc(h.txt)}</p>`).join('')}</div>
<button class="pri" data-a="imprimir">Imprimir ou salvar PDF</button>
${admin()?`<button data-a="link">Gerar link para profissional</button>${S.link?`<div class="card aviso">Link fictício: amparo.exemplo/r/${S.link}<br>Expira em 24 horas.<button data-a="revogar">Revogar link</button></div>`:''}<h2>Rede de cuidado</h2>${S.rede.map((r,n)=>`<div class="card"><h3>${r.nome}</h3><p>${r.papel}</p>${r.papel==='Administrador'?'':`<button data-a="titular" data-id="${n}">Tornar Administrador</button>`}<button data-a="remover" data-id="${n}">Remover da rede</button></div>`).join('')}`:''}`}};
const ficha=()=>{const i=S.idoso;return `<div class="card alerta"><h3>${i.nome}, ${i.idade} anos</h3><p>Tipo sanguíneo: <b>${i.sangue}</b><br>Alergias: <b>${i.alergias.join(', ')}</b><br>Condições: ${i.cronicas}<br>Cartão SUS: ${i.sus}<br>Endereço: ${i.endereco}</p></div>`};
function render(){document.body.classList.toggle('modo-idoso',S.modo);$('#perfil').value=S.perfil;$('#modo').textContent=S.modo?'Desativar Modo Idoso':'Ativar Modo Idoso';$('#modo').setAttribute('aria-pressed',S.modo);$('#relogio').textContent='Horário da demonstração: '+hm(agora());
const abas=[['hoje','💊 Remédios'],['rotina','✅ Rotina'],['hist','🕘 Histórico'],['familia','📋 Ficha']].slice(0,S.perfil==='idoso'?2:4);if(!abas.some(a=>a[0]===S.aba))S.aba='hoje';
$('nav').innerHTML=abas.map(([k,l])=>`<button data-a="aba" data-id="${k}" ${k===S.aba?'aria-current="page"':''}>${l}</button>`).join('');$('#tela').innerHTML=telas[S.aba]();salvar()}
function dose(id,st,motivo){const m=S.meds.find(m=>m.id==id),d=S.doses[id];if(d?.st==='Tomado')return aviso(`Medicamento já administrado por ${d.por} às ${d.h}`);S.doses[id]={st,motivo,por:quem(),h:hm(agora())};log(`${st}: ${m.nome} ${m.dose} (${m.hora}). ${motivo||''}`,{med:+id});aviso(`${st}: ${m.nome} ${m.dose}, às ${hm(agora())}. Para corrigir, use Retificar no Histórico${S.perfil==='idoso'?' (perfil do cuidador)':''}.`)}
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const grupos={dipirona:['dipirona','metamizol','novalgina'],aas:['aas','acetilsalicilico','aspirina']};
function cadastrar(){const v=i=>$('#f-'+i).value.trim();if(!v('nome')||!v('principio')||!v('dose')||!v('hora'))return aviso('Preencha nome, princípio ativo, dosagem e horário.'),'manter';
const m={id:Date.now(),critico:$('#f-critico').checked};['nome','principio','dose','via','dur','cor','hora'].forEach(i=>m[i]=v(i));
if(m.critico&&!admin())return aviso('Só o Administrador Familiar altera medicamentos de uso contínuo.');
const txt=norm(m.nome+' '+m.principio),al=S.idoso.alergias.find(a=>(grupos[norm(a)]||[norm(a)]).some(x=>new RegExp('\\b'+x+'\\b').test(txt)));
const gravar=()=>{S.meds.push(m);log(`Cadastrado: ${m.nome} ${m.dose}${al?' com ciência da alergia a '+al:''}`);aviso('Medicamento salvo.')};
if(al)modal(`<div class="card alerta" role="alert"><h2>Alerta de alergia: ${al}</h2><p>A ficha de Dona Helena registra essa alergia. Confirme com um profissional de saúde antes de usar.</p><label><input type="checkbox" id="ciente">Estou ciente e assumo o registro</label></div>`,()=>{if(!$('#ciente').checked)return false;gravar()});else{gravar();render()}}
const acoes={
aba:id=>S.aba=id,fechaToast:()=>($('#toast').innerHTML='','manter'),ouvir:()=>(falar(lembrete()),'manter'),
tomar:id=>pode()&&dose(id,'Tomado'),adiar:id=>pode()&&dose(id,'Adiado'),
nao:id=>pode()&&modal('<label>Justificativa<textarea id="just"></textarea></label>',()=>{const j=$('#just').value.trim();if(!j)return false;dose(id,'Não administrado',j)}),
excluir:id=>modal('<p>Excluir este medicamento? O histórico será mantido.</p>',()=>{const m=S.meds.find(m=>m.id==id);S.meds=S.meds.filter(x=>x!==m);log('Medicamento excluído: '+m.nome)}),
cadastrar:()=>pode()&&cadastrar(),
tarefa:id=>{if(!pode())return;const t=S.tarefas[id];t.status=t.status==='Pendente'?'Em andamento':'Concluído';log(`${t.txt}: ${t.status}`)},
sinais:()=>{if(!pode())return;const p=$('#pa').value.trim(),g=$('#gl').value;if(!p&&!g)return aviso('Informe a pressão ou a glicemia.');const v=[p&&'Pressão '+p,g&&'glicemia '+g].filter(Boolean).join(', ');S.sinais.push({quando:'Hoje '+hm(agora()),v});log(v);aviso('Registrado: '+v)},
retificar:id=>pode()&&modal('<label>Justificativa da retificação<textarea id="just"></textarea></label>',()=>{const j=$('#just').value.trim();if(!j)return false;const h=S.hist.find(h=>h.id==id);h.ret=true;if(!S.hist.some(x=>x.med===h.med&&x.id>h.id&&!x.ret))delete S.doses[h.med];log(`Retificação de "${h.txt}" Motivo: ${j}`)}),
imprimir:()=>print(),link:()=>S.link=Math.random().toString(36).slice(2,8),revogar:()=>S.link=null,
titular:n=>{S.rede[n].papel='Administrador';log(S.rede[n].nome+' agora é Administrador')},
remover:n=>{const r=S.rede[n];if(r.papel==='Administrador'&&S.rede.filter(x=>x.papel==='Administrador').length<2)return aviso('Não é possível remover o único Administrador. Transfira a titularidade antes.');modal(`<p>Remover ${r.nome} da rede?</p>`,()=>{S.rede.splice(n,1);log(r.nome+' removido da rede')})},
modo:()=>S.modo=!S.modo,
sos:()=>modal(`<h2>Emergência</h2><a class="btn sos" href="tel:192">Ligar SAMU 192</a><a class="btn" href="tel:193">Ligar Bombeiros 193</a><a class="btn" href="tel:+5561900000000">Ligar para Carlos (número fictício)</a>${ficha()}`),
restaurar:()=>modal('<p>Restaurar os dados de demonstração?</p>',()=>{try{localStorage.removeItem(K)}catch{}location.reload()})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(acoes[a](b.dataset.id)==='manter')return;if(!$('#dlg').open&&a!=='imprimir')render()});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='perfil'){S.perfil=t.value;S.modo=t.value==='idoso';S.aba='hoje';$('#toast').innerHTML=''}else if(t.id==='periodo')S.periodo=+t.value;else if(t.dataset.resp){S.tarefas[t.dataset.resp].resp=t.value;log('Tarefa atribuída a '+t.value)}else return;render()});
render();
