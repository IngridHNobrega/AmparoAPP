/**
 * Utilitários de relógio simulado do MVP e classificação de turnos.
 */
export function toMinutes(hhmm) {
  return Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
}

export function formatMinutes(totalMinutes) {
  const hours = String(Math.floor(totalMinutes / 60) % 24).padStart(2, '0');
  const mins = String(totalMinutes % 60).padStart(2, '0');
  return `${hours}:${mins}`;
}

export function getTurno(hhmm) {
  const m = toMinutes(hhmm);
  if (m < 720) return '☀️ Manhã';
  if (m < 1080) return '🌤️ Tarde';
  return '🌙 Noite';
}

export function createClock(initialMinutes) {
  const startTime = Date.now();
  return () => initialMinutes + Math.floor((Date.now() - startTime) / 60000);
}
