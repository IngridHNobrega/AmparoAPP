import { norm } from './utils.js';

const ALLERGY_GROUPS = {
  dipirona: ['dipirona', 'metamizol', 'novalgina'],
  aas: ['aas', 'acetilsalicilico', 'aspirina']
};

/**
 * Verifica se o nome ou princípio ativo coincide com alergias cadastradas.
 */
export function detectAllergy(nome, principio, alergias = []) {
  const text = norm(`${nome} ${principio}`);
  return alergias.find(alergia => {
    const key = norm(alergia);
    const terms = ALLERGY_GROUPS[key] || [key];
    return terms.some(term => new RegExp(`\\b${term}\\b`).test(text));
  }) || null;
}
