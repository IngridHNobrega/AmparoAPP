/**
 * Dados iniciais fictícios do backend para demonstração do MVP AmparoApp.
 */
export const seedData = {
  profiles: [
    {
      id: 'idoso',
      nome: 'Dona Helena',
      nomeCompleto: 'Helena Ribeiro',
      papel: 'Pessoa assistida',
      idade: 74,
      sangue: 'O+',
      cronicas: 'Hipertensão Arterial Sistêmica e Diabetes Mellitus Tipo 2',
      alergias: ['Dipirona', 'AAS'],
      sus: '000 0000 0000 000 (fictício)',
      endereco: 'SQN 000, Bloco A, Apto 204 — Brasília-DF (simulado)'
    },
    {
      id: 'tutor',
      nome: 'Carlos',
      nomeCompleto: 'Carlos Eduardo Ribeiro',
      papel: 'Tutor Familiar (Administrador)',
      idade: 46,
      parentesco: 'Filho',
      telefone: '(61) 90000-0001 (fictício)'
    },
    {
      id: 'cuidador',
      nome: 'Marta',
      nomeCompleto: 'Marta Oliveira Santos',
      papel: 'Cuidadora',
      idade: 39,
      vinculo: 'Cuidadora diurna',
      telefone: '(61) 90000-0002 (fictício)'
    }
  ],
  medications: [
    { id: 1, hora: '07:00', nome: 'Metformina', dose: '500 mg', critico: true },
    { id: 2, hora: '08:00', nome: 'Losartana', dose: '50 mg', critico: true },
    { id: 3, hora: '14:00', nome: 'Cálcio + Vitamina D', dose: '600 mg', critico: false },
    { id: 4, hora: '21:00', nome: 'Sinvastatina', dose: '20 mg', critico: true }
  ],
  cycleCategories: [
    'acordar',
    'banho',
    'almoco',
    'lanche',
    'jantar',
    'remedio',
    'sinais',
    'enfermagem',
    'dormir'
  ]
};
