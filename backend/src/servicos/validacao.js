
import { z } from 'zod';

const texto = (minimo, maximo) => z.string().trim().min(minimo, 'Preencha este campo.')
  .max(maximo, `O campo aceita até ${maximo} caracteres.`);
const email = z.string().trim().max(254).pipe(z.email('Informe um e-mail válido.'))
  .transform((valor) => valor.toLowerCase());
const senha = z.string().min(1, 'Informe a senha.')
  .refine((valor) => Buffer.byteLength(valor, 'utf8') <= 72, 'A senha deve ter até 72 bytes.');

export const id = z.uuidv4('Identificador inválido.').transform((valor) => valor.toLowerCase());
export const login = z.object({ email, senha }).strict();
export const cadastro = login.extend({
  nome_completo: texto(2, 120),
  senha: senha.min(8, 'A senha deve ter pelo menos 8 caracteres.'),
});

export const plano = z.strictObject({
  nome: texto(2, 100),
  descricao: texto(1, 1000),
  valor_mensal: z.number().min(0).max(99999999.99)
    .refine((valor) => /^\d+(\.\d{1,2})?$/.test(String(valor)), 'Informe até duas casas decimais.'),
  duracao_meses: z.number().int().min(1).max(120),
});

export const statusPlano = z.strictObject({ ativo: z.boolean() });
export const contratacao = z.strictObject({ plano_id: id });
export const paginacao = z.object({
  pagina: z.coerce.number().int().min(1).max(1000000).default(1),
  limite: z.coerce.number().int().min(1).max(100).default(20),
});

export function respostaPaginada(registros, { pagina, limite }) {
  return { itens: registros.slice(0, limite), pagina, tem_proxima: registros.length > limite };
}
