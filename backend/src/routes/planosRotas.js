
import { Router } from 'express';
import * as controlador from '../controllers/planosController.js';
import { autenticar, autenticarSeInformado } from '../middlewares/autenticacaoMiddleware.js';
import { autorizarPerfil } from '../middlewares/perfilMiddleware.js';

export const planosRotas = Router();
planosRotas.get('/', autenticarSeInformado, controlador.listar);
planosRotas.use(autenticar, autorizarPerfil('admin'));
planosRotas.post('/', controlador.criar);
planosRotas.put('/:id', controlador.editar);
planosRotas.patch('/:id/status', controlador.alterarStatus);
