
import { Router } from 'express';
import { banco } from '../config/database.js';
import { dashboardAdmin, meuPerfil } from '../controllers/usuariosController.js';
import { autenticar } from '../middlewares/autenticacaoMiddleware.js';
import { autorizarPerfil } from '../middlewares/perfilMiddleware.js';
import { ErroHttp } from '../servicos/erroHttp.js';
import { assinaturasRotas } from './assinaturasRotas.js';
import { authRotas } from './authRotas.js';
import { checkinsRotas } from './checkinsRotas.js';
import { planosRotas } from './planosRotas.js';

import { treinosRotas } from './treinosRotas.js';

export const rotas = Router();
rotas.get('/health', async (_req, res) => {
  try {
    await banco.execute('SELECT 1');
    res.json({ status: 'ok' });
  } catch (erro) {
    console.error('MySQL indisponível no health check.', erro.code);
    throw new ErroHttp(503, 'Banco de dados indisponível.');
  }
});
rotas.use('/treinos', treinosRotas);
rotas.use('/auth', authRotas);
rotas.use('/planos', planosRotas);
rotas.use('/assinaturas', assinaturasRotas);
rotas.use('/checkins', checkinsRotas);
rotas.get('/usuarios/me', autenticar, meuPerfil);
rotas.get('/admin/dashboard', autenticar, autorizarPerfil('admin'), dashboardAdmin);
