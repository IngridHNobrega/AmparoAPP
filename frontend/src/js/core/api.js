/**
 * Cliente leve para integração opcional com a API REST do backend.
 * Se o backend não estiver ativo (ex.: GitHub Pages ou offline),
 * o MVP continua operando 100% no navegador com mock-data.
 */
const DEFAULT_API_URL = 'http://localhost:3001';

export async function checkBackendHealth(baseUrl = DEFAULT_API_URL) {
  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    window.location.hostname !== 'localhost'
  ) {
    return false;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1200);

  try {
    const res = await fetch(`${baseUrl}/api/health`, { signal: controller.signal });
    if (!res.ok) return false;
    const data = await res.json();
    return data?.status === 'ok';
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
