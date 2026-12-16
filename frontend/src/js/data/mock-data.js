const DEMO={
min:540, // relógio simulado: 09:00
perfil:'idoso',aba:'hoje',modo:true,periodo:7,link:null,
idoso:{nome:'Helena Ribeiro',idade:74,sangue:'O+',cronicas:'Hipertensão e diabetes tipo 2',alergias:['Dipirona','AAS'],sus:'000 0000 0000 000 (fictício)',endereco:'SQN 000, Bloco A, Brasília-DF (localização simulada)'},
rede:[{nome:'Carlos',papel:'Administrador'},{nome:'Marta',papel:'Cuidador'},{nome:'Ana',papel:'Visualizador'}],
meds:[
{id:1,hora:'07:00',nome:'Metformina',principio:'Cloridrato de metformina',dose:'500 mg',via:'Oral',dur:'Contínuo',cor:'comprimido branco oval',critico:true},
{id:2,hora:'08:00',nome:'Losartana',principio:'Losartana potássica',dose:'50 mg',via:'Oral',dur:'Contínuo',cor:'comprimido branco redondo',critico:true},
{id:3,hora:'14:00',nome:'Cálcio + Vitamina D',principio:'Carbonato de cálcio',dose:'600 mg',via:'Oral',dur:'90 dias',cor:'comprimido bege',critico:false},
{id:4,hora:'21:00',nome:'Sinvastatina',principio:'Sinvastatina',dose:'20 mg',via:'Oral',dur:'Contínuo',cor:'comprimido rosa',critico:true}],
doses:{},
tarefas:[['Hidratação','Beber um copo de água','Marta'],['Alimentação','Café da manhã','Marta'],['Higiene pessoal','Banho','Marta'],['Caminhada','Caminhar 20 minutos','Carlos']].map((t,i)=>({id:i,cat:t[0],txt:t[1],resp:t[2],status:'Pendente'})),
agenda:[{data:'18/12 às 10:00',esp:'Cardiologia',medico:'Dra. Paula Lima',local:'UBS Asa Norte, sala 3',preparo:'Levar os exames anteriores.'},{data:'22/12 às 07:30',esp:'Exame de sangue',medico:'Laboratório',local:'Laboratório Central, Asa Sul',preparo:'Jejum de 8 horas.'}],
sinais:[{quando:'14/12',v:'Pressão 128x82, glicemia 110'},{quando:'15/12',v:'Pressão 132x84, glicemia 118'}],
adesao:{7:92,15:89,30:87,90:85},
hist:[{id:1,min:420,autor:'Sistema',txt:'Lembrete da Metformina 500 mg enviado'}]
};
