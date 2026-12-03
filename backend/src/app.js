
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { ambiente } from './config/ambiente.js';
import { tratamentoErrosMiddleware } from './middlewares/tratamentoErrosMiddleware.js';
import { rotas } from './routes/index.js';

export const app = express();
app.disable('x-powered-by');
if (ambiente.PROXY_SALTOS) app.set('trust proxy', ambiente.PROXY_SALTOS);
app.use(helmet());
app.use(cors({
  origin: ambiente.FRONTEND_ORIGENS,
  methods: ['GET', 'POST', 'PUT', 'PATCH'],
  allowedHeaders: ['Authorization', 'Content-Type'],
}));
app.put('/api/treinos/alunos/:id', express.json({ limit: '128kb' }));
app.use(express.json({ limit: '16kb' }));
app.use('/api', (_req, res, proximo) => {
  res.set('Cache-Control', 'no-store');
  proximo();
}, rotas);
app.use((_req, res) => res.status(404).json({ mensagem: 'Rota não encontrada.' }));
app.use(tratamentoErrosMiddleware);
