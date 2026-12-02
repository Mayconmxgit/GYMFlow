
import { Router } from 'express';
import * as controlador from '../controllers/checkinsController.js';
import { autenticar } from '../middlewares/autenticacaoMiddleware.js';
import { autorizarPerfil } from '../middlewares/perfilMiddleware.js';

export const checkinsRotas = Router();
checkinsRotas.use(autenticar);
checkinsRotas.post('/', autorizarPerfil('aluno'), controlador.registrar);
checkinsRotas.get('/meus', autorizarPerfil('aluno'), controlador.listarMeus);
checkinsRotas.get('/', autorizarPerfil('admin'), controlador.listarTodos);
