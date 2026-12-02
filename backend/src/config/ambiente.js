
import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });

const inteiro = (minimo, maximo) => z.coerce.number().int().min(minimo).max(maximo);
const origemValida = (valor) => {
  try {
    const url = new URL(valor);
    return ['http:', 'https:'].includes(url.protocol) && url.origin === valor;
  } catch {
    return false;
  }
};

const esquema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('0.0.0.0'),
  PORT: inteiro(1, 65535).default(3017),
  DB_HOST: z.string().min(1),
  DB_PORT: inteiro(1, 65535).default(3306),
  DB_USUARIO: z.string().min(1),
  DB_SENHA: z.string().min(1),
  DB_NOME: z.string().min(1),
  DB_FUSO: z.string().regex(/^(?:[+-](?:0\d|1[0-2]):[0-5]\d|-13:[0-5]\d|\+13:[0-5]\d|\+14:00)$/).default('-03:00'),
  DB_POOL_MAX: inteiro(1, 100).default(10),
  DB_TLS: z.enum(['true', 'false']).default('false').transform((valor) => valor === 'true'),
  DB_TLS_CA: z.string().optional(),
  DB_CHAVE_PUBLICA: z.string().optional(),
  JWT_SEGREDO: z.string().min(32),
  FRONTEND_ORIGENS: z.string().transform((valor) => valor.split(',').map((origem) => origem.trim()))
    .pipe(z.array(z.string().refine(origemValida)).min(1)),
  PROXY_SALTOS: inteiro(0, 5).default(0),
});

const resultado = esquema.safeParse(process.env);
if (!resultado.success) {
  const campos = resultado.error.issues.map(({ path }) => path.join('.')).join(', ');
  throw new Error(`Variáveis de ambiente inválidas ou ausentes: ${campos}.`);
}

export const ambiente = resultado.data;
