
import { obterDashboard } from '../repositorios/dashboardRepositorio.js';

export function meuPerfil(req, res) {
  res.json(req.usuario);
}

export async function dashboardAdmin(_req, res) {
  res.json(await obterDashboard());
}
