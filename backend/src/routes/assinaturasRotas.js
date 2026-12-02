
import { Router } from 'express';
import * as controlador from '../controllers/assinaturasController.js';
import { autenticar } from '../middlewares/autenticacaoMiddleware.js';
import { autorizarPerfil } from '../middlewares/perfilMiddleware.js';

export const assinaturasRotas = Router();
assinaturasRotas.use(autenticar);
assinaturasRotas.post('/contratar', autorizarPerfil('aluno'), controlador.contratar);
assinaturasRotas.get('/minha', autorizarPerfil('aluno'), controlador.listarMinhas);
assinaturasRotas.get('/', autorizarPerfil('admin'), controlador.listarTodas);
