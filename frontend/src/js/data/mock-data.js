/**
 * Dados fictícios iniciais para demonstração do MVP AmparoApp.
 * Todos os dados pessoais e clínicos abaixo são simulados.
 */
export const DEMO = {
  min: 540, // Relógio simulado inicial: 09:00
  perfil: null, // null exibe a tela inicial com os 3 perfis (estilo Netflix/YouTube)
  aba: 'hoje',
  modo: true,
  periodo: 7,
  link: null,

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
    sangue: 'O+',
    cronicas: 'Hipertensão e diabetes tipo 2',
    alergias: ['Dipirona', 'AAS'],
    sus: '000 0000 0000 000 (fictício)',
    endereco: 'SQN 000, Bloco A, Brasília-DF (localização simulada)'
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
      critico: true
    }
  ],

  doses: {},

  tarefas: [
    ['Hidratação', 'Beber um copo de água', 'Marta'],
    ['Alimentação', 'Café da manhã', 'Marta'],
    ['Higiene pessoal', 'Banho', 'Marta'],
    ['Caminhada', 'Caminhar 20 minutos', 'Carlos']
  ].map((t, i) => ({
    id: i,
    cat: t[0],
    txt: t[1],
    resp: t[2],
    status: 'Pendente'
  })),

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
    { quando: '14/12', v: 'Pressão 128x82, glicemia 110' },
    { quando: '15/12', v: 'Pressão 132x84, glicemia 118' }
  ],

  adesao: { 7: 92, 15: 89, 30: 87, 90: 85 },

  hist: [
    {
      id: 1,
      min: 420,
      autor: 'Sistema',
      txt: 'Lembrete da Metformina 500 mg enviado'
    }
  ]
};
