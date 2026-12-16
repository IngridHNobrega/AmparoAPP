import { handleCarePlan, handleHealth, handleListProfiles } from '../controllers/care.controller.js';

const routes = {
  'GET /api/health': handleHealth,
  'GET /api/profiles': handleListProfiles,
  'GET /api/care-plan': handleCarePlan
};

/**
 * Roteador principal da API AmparoApp.
 */
export function routeRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const handler = routes[`${req.method} ${url.pathname}`];

  if (!handler) {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Rota não encontrada' }));
    return;
  }

  handler(req, res);
}
