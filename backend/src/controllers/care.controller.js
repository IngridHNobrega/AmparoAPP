import { getCarePlan, listProfiles } from '../services/care.service.js';

/**
 * Envia resposta JSON padronizada.
 */
function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

export function handleHealth(_req, res) {
  sendJson(res, 200, { status: 'ok', service: 'amparoapp-backend', timestamp: new Date().toISOString() });
}

export function handleListProfiles(_req, res) {
  sendJson(res, 200, { profiles: listProfiles() });
}

export function handleCarePlan(_req, res) {
  sendJson(res, 200, getCarePlan());
}
