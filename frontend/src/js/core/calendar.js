/**
 * Utilitários de calendário semanal e mensal localizados para PT-BR.
 */

export const DIAS_SEMANA = [
  { key: 'seg', curto: 'Seg', nome: 'Segunda-feira' },
  { key: 'ter', curto: 'Ter', nome: 'Terça-feira' },
  { key: 'qua', curto: 'Qua', nome: 'Quarta-feira' },
  { key: 'qui', curto: 'Qui', nome: 'Quinta-feira' },
  { key: 'sex', curto: 'Sex', nome: 'Sexta-feira' },
  { key: 'sab', curto: 'Sáb', nome: 'Sábado' },
  { key: 'dom', curto: 'Dom', nome: 'Domingo' }
];

export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso, delta) {
  const dt = parseISODate(iso);
  dt.setDate(dt.getDate() + delta);
  return toISODate(dt);
}

export function getWeekdayKey(iso) {
  const day = parseISODate(iso).getDay(); // 0 = Dom, 1 = Seg ... 6 = Sáb
  const index = day === 0 ? 6 : day - 1;
  return DIAS_SEMANA[index].key;
}

export function getWeekStartISO(iso) {
  const dt = parseISODate(iso);
  const day = dt.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diffToMonday);
  return toISODate(dt);
}

export function getWeekDays(iso) {
  const mondayISO = getWeekStartISO(iso);
  return DIAS_SEMANA.map((meta, idx) => {
    const dateISO = addDays(mondayISO, idx);
    const dt = parseISODate(dateISO);
    return {
      ...meta,
      iso: dateISO,
      diaNumero: dt.getDate()
    };
  });
}

export function getMonthGrid(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startGridISO = getWeekStartISO(toISODate(firstDay));
  const cells = [];

  for (let i = 0; i < 42; i += 1) {
    const iso = addDays(startGridISO, i);
    const dt = parseISODate(iso);
    cells.push({
      iso,
      diaNumero: dt.getDate(),
      inMonth: dt.getMonth() === monthIndex
    });
    if (i >= 27 && i % 7 === 6 && dt >= lastDay) {
      break;
    }
  }
  return cells;
}

export function formatDateLongBR(iso) {
  const dt = parseISODate(iso);
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(dt);
}

export function formatMonthYearBR(year, monthIndex) {
  const dt = new Date(year, monthIndex, 1);
  return new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric'
  }).format(dt);
}
