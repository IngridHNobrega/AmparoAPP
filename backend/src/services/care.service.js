import { seedData } from '../data/seed.js';

/**
 * Retorna os perfis cadastrados para seleção inicial do MVP.
 */
export function listProfiles() {
  return seedData.profiles;
}

/**
 * Retorna o plano de cuidados resumido para consumo da API.
 */
export function getCarePlan() {
  return {
    assistedPerson: seedData.profiles[0],
    medications: seedData.medications,
    cycleCategories: seedData.cycleCategories
  };
}
