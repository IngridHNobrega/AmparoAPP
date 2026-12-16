/**
 * Utilitários de DOM e sanitização XSS.
 */
export const $ = selector => document.querySelector(selector);

export function esc(text) {
  return String(text).replace(/[&<>"]/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;'
  }[ch]));
}

export function norm(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
