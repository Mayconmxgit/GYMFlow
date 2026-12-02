
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { cadastrar, entrar } from '../controllers/authController.js';

export const authRotas = Router();
authRotas.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { mensagem: 'Muitas tentativas. Aguarde antes de tentar novamente.' },
}));
authRotas.post('/cadastro', cadastrar);
authRotas.post('/login', entrar);
