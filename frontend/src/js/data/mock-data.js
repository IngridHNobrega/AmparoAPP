import { addDays, getWeekdayKey, toISODate } from '../core/calendar.js';

const HOJE_ISO = toISODate(new Date());
const ONTEM_ISO = addDays(HOJE_ISO, -1);
const ANTEONTEM_ISO = addDays(HOJE_ISO, -2);

export const CICLO_TIPOS = {
  acordar: { label: 'Acordar', icon: '🌅', cor: '#F59E0B', periodoPadrao: 'dia' },
  banho: { label: 'Banho', icon: '🚿', cor: '#0284C7', periodoPadrao: 'dia' },
  almoco: { label: 'Almoço', icon: '🍽️', cor: '#D97706', periodoPadrao: 'dia' },
  lanche: { label: 'Lanche', icon: '☕', cor: '#B45309', periodoPadrao: 'dia' },
  jantar: { label: 'Jantar', icon: '🥣', cor: '#7C3AED', periodoPadrao: 'noite' },
  remedio: { label: 'Remédios', icon: '💊', cor: '#1E6B52', periodoPadrao: 'dia' },
  sinais: { label: 'Sinais vitais', icon: '🩺', cor: '#0F4C5C', periodoPadrao: 'dia' },
  saude: { label: 'Saúde / Consulta', icon: '🏥', cor: '#0EA5E9', periodoPadrao: 'dia' },
  enfermagem: { label: 'Enfermagem / Procedimento', icon: '🩹', cor: '#EF4444', periodoPadrao: 'dia' },
  atividade: { label: 'Atividade física', icon: '🚶', cor: '#10B981', periodoPadrao: 'dia' },
  dormir: { label: 'Dormir', icon: '🛌', cor: '#6366F1', periodoPadrao: 'noite' }
};

function buildInitialDosesSemana() {
  const hojeKey = getWeekdayKey(HOJE_ISO);
  const dias = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];
  const idxHoje = dias.indexOf(hojeKey);
  const doses = {};

  dias.forEach((dia, idx) => {
    doses[dia] = {};
    // Dias anteriores ao dia atual nascem preenchidos para demonstrar o contraste verde claro
    if (idx < idxHoje) {
      doses[dia][1] = { st: 'Tomado', por: 'Marta', h: '07:05' };
      doses[dia][2] = { st: 'Tomado', por: 'Marta', h: '08:04' };
      doses[dia][3] = { st: 'Tomado', por: 'Marta', h: '14:10' };
      doses[dia][4] = { st: 'Tomado', por: 'Dona Helena', h: '21:00' };
    } else if (idx === idxHoje) {
      doses[dia][1] = { st: 'Tomado', por: 'Dona Helena', h: '07:05' };
    }
  });

  return doses;
}

/**
 * Dados fictícios iniciais para demonstração do MVP AmparoApp.
 * Todos os dados pessoais e clínicos abaixo são simulados.
 */
export const DEMO = {
  min: 540, // Relógio simulado inicial: 09:00
  perfil: null, // null exibe a tela inicial com os 3 perfis circulares
  aba: 'inicio', // Após login abre no Dashboard Hub com 4 quadrantes
  modo: true,
  periodo: 7,
  link: null,
  hojeISO: HOJE_ISO,
  diaSelecionado: HOJE_ISO,
  periodoCiclo: 'dia', // 'dia' | 'noite'
  calendarioAberto: false,
  diaSemanaMeds: getWeekdayKey(HOJE_ISO),

  perfis: [
    {
      id: 'idoso',
      nome: 'Dona Helena',
      nomeCompleto: 'Helena Ribeiro',
      papel: 'Pessoa assistida',
      descricaoCurta: 'Meus remédios e rotina do dia',
      avatar: 'assets/avatars/helena.svg',
      modoIdosoPadrao: true,
      ficha: {
        idade: 74,
        nascimento: '12/04/1952 (fictício)',
        vinculo: 'Titular do cuidado',
        telefone: '(61) 90000-0010 (fictício)',
        endereco: 'SQN 000, Bloco A, Apto 204 — Asa Norte, Brasília-DF (simulado)',
        sangue: 'O+',
        cronicas: 'Hipertensão Arterial e Diabetes Tipo 2',
        alergias: ['Dipirona', 'AAS'],
        sus: '000 0000 0000 000 (fictício)',
        medicoReferencia: 'Dra. Paula Lima — Cardiologia (UBS Asa Norte)',
        contatoEmergencia: 'Carlos Ribeiro (Filho) — (61) 90000-0001',
        observacoes: 'Prefere lembretes por voz e letra ampliada. Faz caminhada leve pela manhã.'
      }
    },
    {
      id: 'tutor',
      nome: 'Carlos',
      nomeCompleto: 'Carlos Eduardo Ribeiro',
      papel: 'Tutor Familiar',
      descricaoCurta: 'Acompanhar e administrar cuidados',
      avatar: 'assets/avatars/carlos.svg',
      modoIdosoPadrao: false,
      ficha: {
        idade: 46,
        nascimento: '03/09/1980 (fictício)',
        vinculo: 'Filho • Administrador da rede',
        telefone: '(61) 90000-0001 (fictício)',
        email: 'carlos.ribeiro@exemplo.br (fictício)',
        endereco: 'SQS 000, Bloco C — Asa Sul, Brasília-DF (simulado)',
        disponibilidade: 'Contato prioritário 24h para emergências',
        permissoesResumo: 'Aprovar remédios contínuos, gerenciar rede, exportar relatórios e retificar registros.',
        observacoes: 'Acompanha consultas médicas e recebe alertas de atraso superior a 30 min.'
      }
    },
    {
      id: 'cuidador',
      nome: 'Marta',
      nomeCompleto: 'Marta Oliveira Santos',
      papel: 'Cuidadora',
      descricaoCurta: 'Registrar doses, rotina e sinais',
      avatar: 'assets/avatars/marta.svg',
      modoIdosoPadrao: false,
      ficha: {
        idade: 39,
        nascimento: '19/06/1987 (fictício)',
        vinculo: 'Cuidadora de Idosos • Turno diurno',
        telefone: '(61) 90000-0002 (fictício)',
        email: 'marta.cuidadora@exemplo.br (fictício)',
        endereco: 'Asa Norte, Brasília-DF (simulado)',
        turno: 'Segunda a Sexta, 07:30 às 17:30',
        registro: 'Certificação em Cuidado Gerontológico (dado fictício)',
        permissoesResumo: 'Confirmar administração de doses, registrar sinais vitais e atualizar rotina diária.',
        observacoes: 'Responsável por hidratação, café da manhã e aferição diária de pressão e glicemia.'
      }
    }
  ],

  idoso: {
    nome: 'Helena Ribeiro',
    idade: 74,
    nascimento: '12/04/1952',
    sangue: 'O+',
    cronicas: 'Hipertensão Arterial Sistêmica e Diabetes Mellitus Tipo 2',
    alergias: ['Dipirona', 'AAS'],
    sus: '000 0000 0000 000 (fictício)',
    telefone: '(61) 90000-0010 (fictício)',
    contatoEmergencia: 'Carlos Ribeiro (Filho) — (61) 90000-0001',
    medicoReferencia: 'Dra. Paula Lima — Cardiologista (UBS Asa Norte)',
    endereco: 'SQN 000, Bloco A, Apto 204 — Brasília-DF (simulado)'
  },

  rede: [
    { nome: 'Carlos', papel: 'Administrador' },
    { nome: 'Marta', papel: 'Cuidador' },
    { nome: 'Ana', papel: 'Visualizador' }
  ],

  meds: [
    {
      id: 1,
      hora: '07:00',
      nome: 'Metformina',
      principio: 'Cloridrato de metformina',
      dose: '500 mg',
      via: 'Oral',
      dur: 'Contínuo',
      cor: 'comprimido branco oval',
      icone: '💊',
      critico: true
    },
    {
      id: 2,
      hora: '08:00',
      nome: 'Losartana',
      principio: 'Losartana potássica',
      dose: '50 mg',
      via: 'Oral',
      dur: 'Contínuo',
      cor: 'comprimido branco redondo',
      icone: '❤️‍🩹',
      critico: true
    },
    {
      id: 3,
      hora: '14:00',
      nome: 'Cálcio + Vitamina D',
      principio: 'Carbonato de cálcio',
      dose: '600 mg',
      via: 'Oral',
      dur: '90 dias',
      cor: 'comprimido bege',
      icone: '🦴',
      critico: false
    },
    {
      id: 4,
      hora: '21:00',
      nome: 'Sinvastatina',
      principio: 'Sinvastatina',
      dose: '20 mg',
      via: 'Oral',
      dur: 'Contínuo',
      cor: 'comprimido rosa',
      icone: '🌙',
      critico: true
    }
  ],

  dosesSemana: buildInitialDosesSemana(),

  tarefas: [
    { id: 0, hora: '06:30', duracaoMin: 30, cat: 'Despertar', txt: 'Acordar e beber 1 copo de água', resp: 'Marta', status: 'Concluído' },
    { id: 1, hora: '07:30', duracaoMin: 40, cat: 'Alimentação', txt: 'Café da manhã sem açúcar adicionado', resp: 'Marta', status: 'Concluído' },
    { id: 2, hora: '09:00', duracaoMin: 45, cat: 'Higiene pessoal', txt: 'Banho assistido e hidratação da pele', resp: 'Marta', status: 'Em andamento' },
    { id: 3, hora: '10:30', duracaoMin: 30, cat: 'Atividade física', txt: 'Caminhada leve de 20 minutos no jardim', resp: 'Carlos', status: 'Pendente' },
    { id: 4, hora: '12:00', duracaoMin: 60, cat: 'Alimentação', txt: 'Almoço balanceado + hidratação', resp: 'Marta', status: 'Pendente' },
    { id: 5, hora: '16:00', duracaoMin: 30, cat: 'Alimentação', txt: 'Lanche da tarde (fruta e chá)', resp: 'Marta', status: 'Pendente' },
    { id: 6, hora: '17:30', duracaoMin: 30, cat: 'Sinais vitais', txt: 'Aferir pressão arterial e glicemia capilar', resp: 'Marta', status: 'Pendente' },
    { id: 7, hora: '19:30', duracaoMin: 45, cat: 'Alimentação', txt: 'Jantar leve', resp: 'Carlos', status: 'Pendente' },
    { id: 8, hora: '21:30', duracaoMin: 30, cat: 'Descanso', txt: 'Preparar para dormir (luz baixa)', resp: 'Carlos', status: 'Pendente' }
  ],

  agenda: [
    {
      data: '18/12 às 10:00',
      esp: 'Cardiologia',
      medico: 'Dra. Paula Lima',
      local: 'UBS Asa Norte, sala 3',
      preparo: 'Levar os exames anteriores.'
    },
    {
      data: '22/12 às 07:30',
      esp: 'Exame de sangue',
      medico: 'Laboratório',
      local: 'Laboratório Central, Asa Sul',
      preparo: 'Jejum de 8 horas.'
    }
  ],

  sinais: [
    { quando: '14/12', v: 'Pressão 128x82, glicemia 110 mg/dL' },
    { quando: '15/12', v: 'Pressão 132x84, glicemia 118 mg/dL' }
  ],

  adesao: { 7: 92, 15: 89, 30: 87, 90: 85 },

  ciclosPorDia: {
    [HOJE_ISO]: {
      acordar: '06:30',
      dormir: '22:00',
      eventos: [
        { id: 100, hora: '02:20', periodo: 'noite', tipo: 'enfermagem', titulo: 'Acordou para beber água', detalhe: 'Voltou a dormir em 10 min', autor: 'Marta' },
        { id: 101, hora: '06:30', periodo: 'dia', tipo: 'acordar', titulo: 'Acordou bem disposta', detalhe: 'Dormiu 8h seguidas', autor: 'Marta' },
        { id: 102, hora: '07:05', periodo: 'dia', tipo: 'remedio', titulo: 'Metformina 500 mg', detalhe: 'Administrado após o café', autor: 'Dona Helena' },
        { id: 103, hora: '08:15', periodo: 'dia', tipo: 'banho', titulo: 'Banho matinal', detalhe: 'Sem intercorrências', autor: 'Marta' },
        { id: 104, hora: '08:50', periodo: 'dia', tipo: 'sinais', titulo: 'Pressão 126x80 • Glicemia 112', detalhe: 'Valores dentro da meta', autor: 'Marta' },
        { id: 105, hora: '19:45', periodo: 'dia', tipo: 'jantar', titulo: 'Jantar previsto', detalhe: 'Sopa leve de legumes', autor: 'Carlos' },
        { id: 106, hora: '21:00', periodo: 'dia', tipo: 'remedio', titulo: 'Sinvastatina 20 mg', detalhe: 'Horário noturno programado', autor: 'Sistema' }
      ]
    },
    [ONTEM_ISO]: {
      acordar: '06:45',
      dormir: '22:15',
      eventos: [
        { id: 201, hora: '06:45', periodo: 'dia', tipo: 'acordar', titulo: 'Acordou às 06:45', detalhe: 'Bom humor', autor: 'Marta' },
        { id: 202, hora: '07:00', periodo: 'dia', tipo: 'remedio', titulo: 'Metformina 500 mg', detalhe: 'Tomado no horário', autor: 'Marta' },
        { id: 203, hora: '09:30', periodo: 'dia', tipo: 'banho', titulo: 'Banho e troca de curativo', detalhe: 'Procedimento de rotina', autor: 'Marta' },
        { id: 204, hora: '12:15', periodo: 'dia', tipo: 'almoco', titulo: 'Almoço completo', detalhe: 'Boa aceitação alimentar', autor: 'Marta' },
        { id: 205, hora: '16:00', periodo: 'dia', tipo: 'lanche', titulo: 'Lanche da tarde', detalhe: 'Mamão e chá de camomila', autor: 'Marta' },
        { id: 206, hora: '19:30', periodo: 'dia', tipo: 'jantar', titulo: 'Jantar leve', detalhe: 'Omelete com legumes', autor: 'Carlos' },
        { id: 207, hora: '21:00', periodo: 'dia', tipo: 'remedio', titulo: 'Sinvastatina 20 mg', detalhe: 'Confirmado', autor: 'Dona Helena' },
        { id: 208, hora: '22:15', periodo: 'noite', tipo: 'dormir', titulo: 'Foi dormir às 22:15', detalhe: 'Quarto ventilado', autor: 'Carlos' }
      ]
    },
    [ANTEONTEM_ISO]: {
      acordar: '07:00',
      dormir: '21:50',
      eventos: [
        { id: 301, hora: '07:00', periodo: 'dia', tipo: 'acordar', titulo: 'Despertar às 07:00', detalhe: 'Sem queixas', autor: 'Marta' },
        { id: 302, hora: '10:30', periodo: 'dia', tipo: 'enfermagem', titulo: 'Visita de enfermagem', detalhe: 'Avaliação de pé diabético ok', autor: 'Enf. Júlia' },
        { id: 303, hora: '12:30', periodo: 'dia', tipo: 'almoco', titulo: 'Almoço', detalhe: 'Aceitação total', autor: 'Marta' },
        { id: 304, hora: '21:50', periodo: 'noite', tipo: 'dormir', titulo: 'Início do sono', detalhe: 'Noite calma', autor: 'Carlos' }
      ]
    }
  },

  hist: [
    {
      id: 1,
      min: 425,
      autor: 'Dona Helena',
      txt: 'Tomado: Metformina 500 mg (07:00)'
    }
  ]
};
